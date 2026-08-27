pub mod linter;
pub mod slash_commands;

use zed_extension_api::{
    self as zed, Command, ContextServerId, Project, Result, SlashCommand, SlashCommandOutput,
    Worktree,
};

struct ZinguaZedExtension;

impl zed::Extension for ZinguaZedExtension {
    fn new() -> Self {
        Self
    }

    fn run_slash_command(
        &self,
        command: SlashCommand,
        args: Vec<String>,
        worktree: Option<&Worktree>,
    ) -> Result<SlashCommandOutput, String> {
        slash_commands::handle_slash_command(command, args, worktree)
    }

    fn context_server_command(
        &mut self,
        _context_server_id: &ContextServerId,
        _project: &Project,
    ) -> Result<Command, String> {
        Err("ZinguaZed slash commands execute directly within Zed".to_string())
    }
}

zed::register_extension!(ZinguaZedExtension);
