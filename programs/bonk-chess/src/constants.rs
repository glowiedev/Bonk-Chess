use anchor_lang::prelude::Pubkey;

pub const MAX_FEN_LENGTH: usize = 4 + 92;
pub const DISCRIMINATOR_LENGTH: usize = 8;
pub const PUBLIC_KEY_LENGTH: usize = 32;
pub const U64_LENGTH: usize = 8;
pub const U16_LENGTH: usize = 2;
pub const BUMP_LENGTH: usize = 1;
pub const ENUM_LENGTH: usize = 1;
pub const HANDLE_LENGTH: usize = 4 + 15;

pub const TOKEN_MINT: Pubkey =
    Pubkey::from_str_const("C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk");
