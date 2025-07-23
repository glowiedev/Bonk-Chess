use crate::constants::TOKEN_MINT;
use crate::errors::GameError;
use crate::state::game::{Game, GameStatus};
use crate::state::rating::Rating;
use crate::util::distribution::calculate_distribution_amounts;
use anchor_lang::prelude::*;
use anchor_spl::token::{self, Burn, Mint, Token, TokenAccount, Transfer};

pub fn join(ctx: Context<Join>) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(game.wager_amount == 0, GameError::IsAWageredGame);
    require!(
        game.status == GameStatus::WaitingForOpponent,
        GameError::GameNotWaiting
    );
    if let Some(invited_opponent) = game.opponent {
        require_keys_eq!(invited_opponent, player, GameError::NotInvited);
    }
    require_keys_neq!(
        game.player_white,
        player,
        GameError::PlayerCannotJoinOwnGame
    );
    game.player_black = player;
    game.player_black_delegate = player;
    game.status = GameStatus::Active;
    game.game_start_timestamp = Clock::get()?.unix_timestamp;
    msg!("Joining Chess Game as Black.");
    Ok(())
}

#[derive(Accounts)]
pub struct Join<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
}

pub fn join_wager(ctx: Context<JoinWager>) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(game.wager_amount != 0, GameError::NotAWageredGame);
    let decimals = u64::pow(10, ctx.accounts.wager_mint.decimals as u32);
    let wager_with_decimals = game.wager_amount * decimals;
    require!(
        game.status == GameStatus::WaitingForOpponent,
        GameError::GameNotWaiting
    );
    if let Some(invited_opponent) = game.opponent {
        require_keys_eq!(invited_opponent, player, GameError::NotInvited);
    }
    require_keys_neq!(
        game.player_white,
        player,
        GameError::PlayerCannotJoinOwnGame
    );
    game.player_black = player;
    game.player_black_delegate = player;
    game.status = GameStatus::Active;
    game.game_start_timestamp = Clock::get()?.unix_timestamp;
    msg!("Joining Chess Game as Black.");
    let (burn_amount, prize_amount) = calculate_distribution_amounts(wager_with_decimals, decimals);
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.player_token_account.to_account_info(),
                to: ctx.accounts.token_vault.to_account_info(),
                authority: ctx.accounts.player.to_account_info(),
            },
        ),
        wager_with_decimals - (burn_amount + prize_amount),
    )?;
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.player_token_account.to_account_info(),
                to: ctx.accounts.prize_pool.to_account_info(),
                authority: ctx.accounts.player.to_account_info(),
            },
        ),
        prize_amount,
    )?;
    token::burn(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Burn {
                mint: ctx.accounts.wager_mint.to_account_info(),
                from: ctx.accounts.player_token_account.to_account_info(),
                authority: ctx.accounts.player.to_account_info(),
            },
        ),
        burn_amount,
    )?;
    msg!("Transfer wager into vault.");
    Ok(())
}

#[derive(Accounts)]
pub struct JoinWager<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(
        mut,
        address = TOKEN_MINT
    )]
    pub wager_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"prize", wager_mint.key().as_ref()], bump, token::mint = wager_mint, token::authority = prize_pool)]
    pub prize_pool: Account<'info, TokenAccount>,
    #[account(mut, seeds = [b"vault", game.key().as_ref()], bump = game.vault_bump, token::mint = wager_mint, token::authority = game)]
    pub token_vault: Account<'info, TokenAccount>,
    #[account(
            mut,
            constraint = player_token_account.mint == wager_mint.key(),
            constraint = player_token_account.owner == player.key()
        )]
    pub player_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}
