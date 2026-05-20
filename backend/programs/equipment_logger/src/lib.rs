use anchor_lang::prelude::*;

declare_id!("AG7ask4ocuGv1yaaG7NwEJBj6wfqmSKUr8ECPnX8HiJU");

#[program]
pub mod equipment_logger {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let config = &mut ctx.accounts.config;
        config.admin = ctx.accounts.admin.key();
        config.machine_count = 0;
        Ok(())
    }

    pub fn register_machine(ctx: Context<RegisterMachine>, name: String) -> Result<()> {
        require!(name.len() > 0 && name.len() <= 64, EquipmentError::InvalidMachineName);

        let config = &mut ctx.accounts.config;
        let machine = &mut ctx.accounts.machine;

        machine.id = config.machine_count;
        machine.name = name;
        machine.total_hours = 0;
        machine.current_user = None;
        machine.created_at = Clock::get()?.unix_timestamp;

        config.machine_count += 1;

        Ok(())
    }

    pub fn certify_user(
        ctx: Context<CertifyUser>,
        user: Pubkey,
        machine_id: u64,
    ) -> Result<()> {
        let certification = &mut ctx.accounts.certification;
        certification.user = user;
        certification.machine_id = machine_id;
        certification.certified_at = Clock::get()?.unix_timestamp;
        certification.is_active = true;

        Ok(())
    }

    pub fn check_in(ctx: Context<CheckIn>, machine_id: u64) -> Result<()> {
        let certification = &ctx.accounts.certification;
        require!(certification.is_active, EquipmentError::UserNotCertified);

        let machine = &mut ctx.accounts.machine;
        require!(machine.current_user.is_none(), EquipmentError::MachineInUse);
        require!(machine.id == machine_id, EquipmentError::InvalidMachineId);

        let session = &mut ctx.accounts.session;
        session.user = ctx.accounts.user.key();
        session.machine_id = machine_id;
        session.start_time = Clock::get()?.unix_timestamp;
        session.end_time = 0;
        session.is_active = true;

        machine.current_user = Some(ctx.accounts.user.key());

        Ok(())
    }

    pub fn check_out(ctx: Context<CheckOut>, machine_id: u64) -> Result<()> {
        let machine = &mut ctx.accounts.machine;
        require!(machine.current_user.is_some(), EquipmentError::MachineNotInUse);
        require!(
            machine.current_user.unwrap() == ctx.accounts.user.key(),
            EquipmentError::Unauthorized
        );

        let session = &mut ctx.accounts.session;
        require!(session.is_active, EquipmentError::SessionNotActive);

        let now = Clock::get()?.unix_timestamp;
        session.end_time = now;
        session.is_active = false;

        let duration_seconds = (now - session.start_time) as u64;
        let duration_hours = duration_seconds as f64 / 3600.0;

        machine.total_hours += duration_hours as u32;
        machine.current_user = None;

        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + Config::INIT_SPACE,
        seeds = [b"config"],
        bump
    )]
    pub config: Account<'info, Config>,

    #[account(mut)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RegisterMachine<'info> {
    #[account(mut)]
    pub config: Account<'info, Config>,

    #[account(
        init,
        payer = admin,
        space = 8 + Machine::INIT_SPACE,
        seeds = [b"machine", config.machine_count.to_le_bytes().as_ref()],
        bump
    )]
    pub machine: Account<'info, Machine>,

    #[account(mut, address = config.admin)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(user: Pubkey, machine_id: u64)]
pub struct CertifyUser<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + Certification::INIT_SPACE,
        seeds = [b"certification", user.as_ref(), machine_id.to_le_bytes().as_ref()],
        bump
    )]
    pub certification: Account<'info, Certification>,

    #[account(mut)]
    pub machine: Account<'info, Machine>,

    #[account(mut, address = machine.admin)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(machine_id: u64)]
pub struct CheckIn<'info> {
    #[account(
        seeds = [b"certification", user.key().as_ref(), machine_id.to_le_bytes().as_ref()],
        bump
    )]
    pub certification: Account<'info, Certification>,

    #[account(mut, seeds = [b"machine", machine_id.to_le_bytes().as_ref()], bump)]
    pub machine: Account<'info, Machine>,

    #[account(
        init_if_needed,
        payer = user,
        space = 8 + Session::INIT_SPACE,
        seeds = [b"session", user.key().as_ref(), machine_id.to_le_bytes().as_ref()],
        bump
    )]
    pub session: Account<'info, Session>,

    #[account(mut)]
    pub user: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(machine_id: u64)]
pub struct CheckOut<'info> {
    #[account(mut, seeds = [b"machine", machine_id.to_le_bytes().as_ref()], bump)]
    pub machine: Account<'info, Machine>,

    #[account(mut, seeds = [b"session", user.key().as_ref(), machine_id.to_le_bytes().as_ref()], bump)]
    pub session: Account<'info, Session>,

    #[account(mut)]
    pub user: Signer<'info>,
}

#[account]
pub struct Config {
    pub admin: Pubkey,
    pub machine_count: u64,
}

impl Config {
    pub const INIT_SPACE: usize = 32 + 8;
}

#[account]
pub struct Machine {
    pub id: u64,
    pub name: String,
    pub total_hours: u32,
    pub current_user: Option<Pubkey>,
    pub admin: Pubkey,
    pub created_at: i64,
}

impl Machine {
    pub const INIT_SPACE: usize = 8 + 64 + 4 + 33 + 32 + 8;
}

#[account]
pub struct Certification {
    pub user: Pubkey,
    pub machine_id: u64,
    pub certified_at: i64,
    pub is_active: bool,
}

impl Certification {
    pub const INIT_SPACE: usize = 32 + 8 + 8 + 1;
}

#[account]
pub struct Session {
    pub user: Pubkey,
    pub machine_id: u64,
    pub start_time: i64,
    pub end_time: i64,
    pub is_active: bool,
}

impl Session {
    pub const INIT_SPACE: usize = 32 + 8 + 8 + 8 + 1;
}

#[error_code]
pub enum EquipmentError {
    #[msg("Machine name must be 1-64 characters")]
    InvalidMachineName,
    #[msg("User is not certified for this machine")]
    UserNotCertified,
    #[msg("Machine is already in use")]
    MachineInUse,
    #[msg("Machine is not in use")]
    MachineNotInUse,
    #[msg("Invalid machine ID")]
    InvalidMachineId,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Session is not active")]
    SessionNotActive,
}
