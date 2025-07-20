use crate::constants::*;
use anchor_lang::prelude::*;

#[account]
pub struct Rating {
    pub player: Pubkey,
    pub elo: u16,
    pub handle: String,
    pub bump: u8,
}

impl Rating {
    pub const LEN: usize =
        DISCRIMINATOR_LENGTH + PUBLIC_KEY_LENGTH + HANDLE_LENGTH + U16_LENGTH + BUMP_LENGTH;
}
