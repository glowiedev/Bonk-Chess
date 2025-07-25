use crate::errors::GameError;
use crate::state::game::Game;
use crate::state::rating::Rating;
use crate::util::distribution::calculate_distribution_amounts;
use crate::{constants::*, state::game::GameStatus};
use anchor_lang::prelude::*;
use anchor_spl::token::{self, Burn, Mint, Token, TokenAccount, Transfer};
use shakmaty::{fen::Fen, Chess, EnPassantMode};

pub fn initialize(
    ctx: Context<Initialize>,
    game_seed: Pubkey,
    opponent: Option<Pubkey>,
) -> Result<()> {
    let player = ctx.accounts.player.key();
    if let Some(opponent) = opponent {
        require_keys_neq!(opponent, player, GameError::PlayerCannotJoinOwnGame);
    }
    let chess_board = Chess::new();
    let game = &mut ctx.accounts.game;
    game.player_white = player;
    game.player_white_delegate = player;
    game.opponent = opponent;
    game.status = GameStatus::WaitingForOpponent;
    game.seed = game_seed;
    game.fen = Fen::from_position(chess_board, EnPassantMode::Always).to_string();
    game.wager_amount = 0;
    game.bump = ctx.bumps.game;

    msg!("Creating Chess Game as White.");

    Ok(())
}

#[derive(Accounts)]
#[instruction(game_seed: Pubkey, opponent: Option<Pubkey>)]
pub struct Initialize<'info> {
    #[account(init, payer = player, space = Game::LEN, seeds = [b"game", game_seed.as_ref()], bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn initialize_wager(
    ctx: Context<InitializeWager>,
    game_seed: Pubkey,
    wager_amount: u64,
    opponent: Option<Pubkey>,
) -> Result<()> {
    let decimals = u64::pow(10, ctx.accounts.wager_mint.decimals as u32);
    let wager_with_decimals = wager_amount * decimals;
    // Ensure Wager is more than or equal to 10k tokens.
    require!(
        wager_with_decimals >= 10_000 * decimals,
        GameError::WagerTooSmall
    );
    // Ensure Wager is less than or equal to 1m tokens.
    require!(
        wager_with_decimals <= 1_000_000 * decimals,
        GameError::WagerTooLarge
    );
    let player = ctx.accounts.player.key();
    if let Some(opponent) = opponent {
        require_keys_neq!(opponent, player, GameError::PlayerCannotJoinOwnGame);
    }
    let chess_board = Chess::new();
    let game = &mut ctx.accounts.game;
    game.player_white = player;
    game.player_white_delegate = player;
    game.opponent = opponent;
    game.status = GameStatus::WaitingForOpponent;
    game.seed = game_seed;
    game.fen = Fen::from_position(chess_board, EnPassantMode::Always).to_string();
    game.wager_amount = wager_amount;
    game.bump = ctx.bumps.game;
    game.vault_bump = ctx.bumps.token_vault;
    msg!("Creating Chess Game as White.");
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
#[instruction(game_seed: Pubkey, wager_amount: u64, opponent: Option<Pubkey>)]
pub struct InitializeWager<'info> {
    #[account(init, payer = player, space = Game::LEN, seeds = [b"game", game_seed.as_ref()], bump)]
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
    #[account(init, payer = player, seeds = [b"vault", game.key().as_ref()], bump, token::mint = wager_mint, token::authority = game)]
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
