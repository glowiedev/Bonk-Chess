use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

use crate::{constants::TOKEN_MINT, errors::PrizeError, state::rating::Rating};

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
    #[account(
        constraint = chess_program.upgrade_authority_address == Some(payer.key()) @ PrizeError::InvalidAuthority
    )]
    pub chess_program: Account<'info, ProgramData>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn distribute_prize(ctx: Context<DistributePrize>) -> Result<()> {
    require!(
        ctx.accounts.winner1.elo >= ctx.accounts.winner2.elo,
        PrizeError::WinnersNotInOrder
    );
    require!(
        ctx.accounts.winner2.elo >= ctx.accounts.winner3.elo,
        PrizeError::WinnersNotInOrder
    );

    let total_prize = ctx.accounts.prize_pool.amount;
    if total_prize == 0 {
        msg!("Prize pool is empty, no prizes to distribute.");
        return Ok(());
    }

    let prize1 = total_prize
        .checked_mul(50)
        .unwrap()
        .checked_div(100)
        .unwrap();
    let prize2 = total_prize
        .checked_mul(30)
        .unwrap()
        .checked_div(100)
        .unwrap();
    let prize3 = total_prize.saturating_sub(prize1).saturating_sub(prize2);

    msg!("Total prize pool: {}", total_prize);
    msg!("Distributing prizes to top 3 winners.");

    if prize1 > 0 {
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.prize_pool.to_account_info(),
                    to: ctx.accounts.winner1_token_account.to_account_info(),
                    authority: ctx.accounts.prize_pool.to_account_info(),
                },
            ),
            prize1,
        )?;
    }

    if prize2 > 0 {
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.prize_pool.to_account_info(),
                    to: ctx.accounts.winner2_token_account.to_account_info(),
                    authority: ctx.accounts.prize_pool.to_account_info(),
                },
            ),
            prize2,
        )?;
    }

    if prize3 > 0 {
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.prize_pool.to_account_info(),
                    to: ctx.accounts.winner3_token_account.to_account_info(),
                    authority: ctx.accounts.prize_pool.to_account_info(),
                },
            ),
            prize3,
        )?;
    }

    Ok(())
}

#[derive(Accounts)]
pub struct DistributePrize<'info> {
    #[account(
        address = TOKEN_MINT
    )]
    pub wager_mint: Account<'info, Mint>,
    #[account(mut, seeds = [b"prize", wager_mint.key().as_ref()], bump, token::mint = wager_mint, token::authority = prize_pool)]
    pub prize_pool: Account<'info, TokenAccount>,
    #[account(seeds = [b"rating", winner1.player.as_ref()], bump = winner1.bump)]
    pub winner1: Account<'info, Rating>,
    #[account(
            constraint = winner1_token_account.mint == wager_mint.key(),
            constraint = winner1_token_account.owner == winner1.player.key()
        )]
    pub winner1_token_account: Account<'info, TokenAccount>,
    #[account(seeds = [b"rating", winner2.player.as_ref()], bump = winner2.bump)]
    pub winner2: Account<'info, Rating>,
    #[account(
            constraint = winner2_token_account.mint == wager_mint.key(),
            constraint = winner2_token_account.owner == winner2.player.key()
        )]
    pub winner2_token_account: Account<'info, TokenAccount>,
    #[account(seeds = [b"rating", winner3.player.as_ref()], bump = winner3.bump)]
    pub winner3: Account<'info, Rating>,
    #[account(
            constraint = winner3_token_account.mint == wager_mint.key(),
            constraint = winner3_token_account.owner == winner3.player.key()
        )]
    pub winner3_token_account: Account<'info, TokenAccount>,
    pub authority: Signer<'info>,
    #[account(
        constraint = chess_program.upgrade_authority_address == Some(authority.key()) @ PrizeError::InvalidAuthority
    )]
    pub chess_program: Account<'info, ProgramData>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}
