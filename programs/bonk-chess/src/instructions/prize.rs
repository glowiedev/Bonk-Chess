use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount};

use crate::{constants::TOKEN_MINT, errors::PrizeError};

pub fn initialize_prize(ctx: Context<InitializePrize>) -> Result<()> {
    msg!("Prize pool token account created!");
    msg!("PDA: {}", ctx.accounts.prize_pool.key());
    Ok(())
}

#[derive(Accounts)]
pub struct InitializePrize<'info> {
    #[account(
        address = TOKEN_MINT
    )]
    pub wager_mint: Account<'info, Mint>,
    #[account(init, payer = payer, seeds = [b"prize", wager_mint.key().as_ref()], bump, token::mint = wager_mint, token::authority = prize_pool)]
    pub prize_pool: Account<'info, TokenAccount>,
    #[account(mut)]
    pub payer: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn distribute_prize(_: Context<DistributePrize>) -> Result<()> {
    Ok(())
}

#[derive(Accounts)]
pub struct DistributePrize<'info> {
    pub authority: Signer<'info>,
    #[account(
        constraint = chess_program.upgrade_authority_address == Some(authority.key()) @ PrizeError::InvalidAuthority
    )]
    pub chess_program: Account<'info, ProgramData>,
}
