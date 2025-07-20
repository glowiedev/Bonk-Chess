use anchor_lang::prelude::*;

use crate::{errors::PrizeError, state::rating::Rating};

pub fn initialize_profile(ctx: Context<InitializeProfile>) -> Result<()> {
    let rating = &mut ctx.accounts.rating;
    rating.player = ctx.accounts.player.key();
    rating.elo = 1200;
    rating.handle = "".to_string();
    rating.bump = ctx.bumps.rating;
    msg!("Created rating account.");
    Ok(())
}

#[derive(Accounts)]
pub struct InitializeProfile<'info> {
    #[account(init, payer = player, space = Rating::LEN, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: Account<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn update_handle(ctx: Context<UpdateHandle>, handle: String) -> Result<()> {
    let rating = &mut ctx.accounts.rating;
    rating.handle = handle;
    msg!("Updated Handle.");
    Ok(())
}

#[derive(Accounts)]
pub struct UpdateHandle<'info> {
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump = rating.bump)]
    pub rating: Account<'info, Rating>,
    pub player: UncheckedAccount<'info>,
    pub authority: Signer<'info>,
    #[account(
        constraint = chess_program.upgrade_authority_address == Some(authority.key()) @ PrizeError::InvalidAuthority
    )]
    pub chess_program: Account<'info, ProgramData>,
}
