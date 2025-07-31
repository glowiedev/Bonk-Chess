use crate::{
    constants::TOKEN_MINT,
    errors::GameError,
    state::{
        game::{Game, GameStatus},
        rating::Rating,
    },
    util::{distribution::calculate_distribution_amounts, elo::change_elo},
};
use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, Transfer};
use shakmaty::{fen::Fen, Chess, Position};

pub fn claim(ctx: Context<Claim>) -> Result<()> {
    let claimant = ctx.accounts.claimant.key();
    let game = &mut ctx.accounts.game;
    require!(game.wager_amount != 0, GameError::NotAWageredGame);
    require!(
        (claimant == game.player_white && game.player_white_delegate != Pubkey::default())
            || (claimant == game.player_black && game.player_white_delegate != Pubkey::default()),
        GameError::NotYourGame
    );
    let decimals = u64::pow(10, ctx.accounts.wager_mint.decimals as u32);
    let wager_with_decimals = game.wager_amount * decimals;
    if game.status == GameStatus::Active
        && ((game.last_move_timestamp == 0
            && Clock::get()?.unix_timestamp - game.game_start_timestamp > 900)
            || Clock::get()?.unix_timestamp - game.last_move_timestamp > 900)
    {
        let current_board: Chess = Fen::from_ascii(game.fen.as_bytes())
            .map_err(|_| error!(GameError::InvalidFen))
            .map(|fen| {
                fen.into_position(shakmaty::CastlingMode::Standard)
                    .map_err(|_| error!(GameError::InvalidFen))
                    .unwrap()
            })
            .unwrap();
        let (winner, status) = match current_board.turn().is_white() {
            true => ("Black won.", GameStatus::BlackWon),
            false => ("White won.", GameStatus::WhiteWon),
        };
        game.status = status;
        msg!("Game timed out. {}", winner);
        let mut rating_white = ctx.accounts.rating_white.load_mut()?;
        let mut rating_black = ctx.accounts.rating_black.load_mut()?;
        let change = change_elo(rating_white.elo, rating_black.elo, game.status.clone());
        if change.0 > 0 {
            rating_white.elo = rating_white.elo.saturating_add(change.0 as u16);
        } else {
            rating_white.elo = rating_white.elo.saturating_sub(change.0.abs() as u16);
        }
        if change.1 > 0 {
            rating_black.elo = rating_black.elo.saturating_add(change.1 as u16);
        } else {
            rating_black.elo = rating_black.elo.saturating_sub(change.1.abs() as u16);
        }
    }
    require!(
        game.status != GameStatus::Active,
        GameError::GameNotFinishedOrTimedOut
    );
    let wager_amount = calculate_distribution_amounts(wager_with_decimals, decimals);
    let wager_amount = wager_with_decimals - (wager_amount.0 + wager_amount.1);
    let seed = game.seed.clone();
    let game_seeds = &[b"game".as_ref(), seed.as_ref(), &[game.bump]];
    let signer_seeds = &[&game_seeds[..]];
    match game.status {
        GameStatus::WaitingForOpponent => {
            require_keys_eq!(claimant, game.player_white, GameError::NotYourGame);
            msg!("Game Cancelled. Returning wager.");
            token::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    Transfer {
                        from: ctx.accounts.token_vault.to_account_info(),
                        to: ctx.accounts.claimant_token_account.to_account_info(),
                        authority: game.to_account_info(),
                    },
                    signer_seeds,
                ),
                wager_amount,
            )?;
            token::close_account(CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                CloseAccount {
                    account: ctx.accounts.token_vault.to_account_info(),
                    destination: ctx.accounts.claimant.to_account_info(),
                    authority: game.to_account_info(),
                },
                signer_seeds,
            ))?;
            msg!("Closed vault.");
            game.status = GameStatus::Draw;
            game.player_white_delegate = Pubkey::default();
        }
        GameStatus::WhiteWon | GameStatus::BlackWon => {
            require_keys_neq!(game.player_black, Pubkey::default(), GameError::NotYourGame);
            require_keys_neq!(game.player_white, Pubkey::default(), GameError::NotYourGame);
            let winner = if game.status == GameStatus::WhiteWon {
                game.player_white
            } else {
                game.player_black
            };
            require_keys_eq!(claimant, winner, GameError::NotTheWinner);
            msg!("Victory claimed! Redeeming wager.");
            token::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    Transfer {
                        from: ctx.accounts.token_vault.to_account_info(),
                        to: ctx.accounts.claimant_token_account.to_account_info(),
                        authority: game.to_account_info(),
                    },
                    signer_seeds,
                ),
                wager_amount.checked_mul(2).unwrap(),
            )?;
            token::close_account(CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                CloseAccount {
                    account: ctx.accounts.token_vault.to_account_info(),
                    destination: ctx.accounts.claimant.to_account_info(),
                    authority: game.to_account_info(),
                },
                signer_seeds,
            ))?;
            msg!("Closed vault.");
            game.player_white_delegate = Pubkey::default();
            game.player_black_delegate = Pubkey::default();
        }
        GameStatus::Draw => {
            msg!("Draw detected. Returning wager.");
            token::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    Transfer {
                        from: ctx.accounts.token_vault.to_account_info(),
                        to: ctx.accounts.claimant_token_account.to_account_info(),
                        authority: game.to_account_info(),
                    },
                    signer_seeds,
                ),
                wager_amount,
            )?;
            if claimant == game.player_white {
                game.player_white_delegate = Pubkey::default();
            } else {
                game.player_black_delegate = Pubkey::default();
            }
            if game.player_white_delegate == Pubkey::default()
                && game.player_black_delegate == Pubkey::default()
            {
                token::close_account(CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    CloseAccount {
                        account: ctx.accounts.token_vault.to_account_info(),
                        destination: ctx.accounts.claimant.to_account_info(),
                        authority: game.to_account_info(),
                    },
                    signer_seeds,
                ))?;
                msg!("Both players have reclaimed their wager. Closed vault.");
            }
        }
        _ => return err!(GameError::GameNotFinishedOrTimedOut),
    }
    Ok(())
}

#[derive(Accounts)]
pub struct Claim<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", game.player_white.key().as_ref()], bump)]
    pub rating_white: AccountLoader<'info, Rating>,
    #[account(mut, seeds = [b"rating", game.player_black.key().as_ref()], bump)]
    pub rating_black: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub claimant: Signer<'info>,
    #[account(
        address = TOKEN_MINT
    )]
    pub wager_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"vault", game.key().as_ref()], bump = game.vault_bump, token::mint = wager_mint, token::authority = game)]
    pub token_vault: Account<'info, TokenAccount>,
    #[account(mut, constraint = claimant_token_account.owner == claimant.key(), constraint = claimant_token_account.mint == wager_mint.key())]
    pub claimant_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
    let claimant = ctx.accounts.claimant.key();
    let game = &mut ctx.accounts.game;
    require!(game.wager_amount != 0, GameError::NotAWageredGame);
    require_keys_eq!(
        claimant.key(),
        game.player_white.key(),
        GameError::NotYourGame
    );
    require!(
        game.status == GameStatus::WaitingForOpponent,
        GameError::GameNotWaiting
    );
    msg!("Game Cancelled. Returning wager.");
    let decimals = u64::pow(10, ctx.accounts.wager_mint.decimals as u32);
    let wager_with_decimals = game.wager_amount * decimals;
    let wager_amount = calculate_distribution_amounts(wager_with_decimals, decimals);
    let wager_amount = wager_with_decimals - (wager_amount.0 + wager_amount.1);
    let seed = game.seed.clone();
    let game_seeds = &[b"game".as_ref(), seed.as_ref(), &[game.bump]];
    let signer_seeds = &[&game_seeds[..]];
    token::transfer(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.token_vault.to_account_info(),
                to: ctx.accounts.claimant_token_account.to_account_info(),
                authority: game.to_account_info(),
            },
            signer_seeds,
        ),
        wager_amount,
    )?;
    token::close_account(CpiContext::new_with_signer(
        ctx.accounts.token_program.to_account_info(),
        CloseAccount {
            account: ctx.accounts.token_vault.to_account_info(),
            destination: ctx.accounts.claimant.to_account_info(),
            authority: game.to_account_info(),
        },
        signer_seeds,
    ))?;
    msg!("Closed vault.");
    game.status = GameStatus::Draw;
    game.player_white_delegate = Pubkey::default();
    Ok(())
}

#[derive(Accounts)]
pub struct Cancel<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut)]
    pub claimant: Signer<'info>,
    #[account(
        address = TOKEN_MINT
    )]
    pub wager_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"vault", game.key().as_ref()], bump = game.vault_bump, token::mint = wager_mint, token::authority = game)]
    pub token_vault: Account<'info, TokenAccount>,
    #[account(mut, constraint = claimant_token_account.owner == claimant.key(), constraint = claimant_token_account.mint == wager_mint.key())]
    pub claimant_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn timeout(ctx: Context<Timeout>) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(game.status == GameStatus::Active, GameError::GameIsActive);
    require!(
        (player == game.player_white) || (player == game.player_black),
        GameError::NotYourGame
    );
    let current_time = Clock::get()?.unix_timestamp;
    require_gt!(
        game.game_start_timestamp,
        0,
        GameError::GameNotFinishedOrTimedOut
    );
    require!(
        (game.last_move_timestamp == 0 && (current_time - game.game_start_timestamp) > 900)
            || (game.last_move_timestamp > 0 && (current_time - game.last_move_timestamp) > 900),
        GameError::GameNotFinishedOrTimedOut
    );
    let current_board: Chess = Fen::from_ascii(game.fen.as_bytes())
        .map_err(|_| error!(GameError::InvalidFen))
        .map(|fen| {
            fen.into_position(shakmaty::CastlingMode::Standard)
                .map_err(|_| error!(GameError::InvalidFen))
                .unwrap()
        })
        .unwrap();
    let (winner, status) = match current_board.turn().is_white() {
        true => ("Black won.", GameStatus::BlackWon),
        false => ("White won.", GameStatus::WhiteWon),
    };
    game.status = status;
    msg!("Game timed out. {}", winner);
    let mut rating_white = ctx.accounts.rating_white.load_mut()?;
    let mut rating_black = ctx.accounts.rating_black.load_mut()?;
    let change = change_elo(rating_white.elo, rating_black.elo, game.status.clone());
    if change.0 > 0 {
        rating_white.elo = rating_white.elo.saturating_add(change.0 as u16);
    } else {
        rating_white.elo = rating_white.elo.saturating_sub(change.0.abs() as u16);
    }
    if change.1 > 0 {
        rating_black.elo = rating_black.elo.saturating_add(change.1 as u16);
    } else {
        rating_black.elo = rating_black.elo.saturating_sub(change.1.abs() as u16);
    }
    Ok(())
}

#[derive(Accounts)]
pub struct Timeout<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", game.player_white.key().as_ref()], bump)]
    pub rating_white: AccountLoader<'info, Rating>,
    #[account(mut, seeds = [b"rating", game.player_black.key().as_ref()], bump)]
    pub rating_black: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
}
