pub mod linter;
pub mod slash_commands;

use zed_extension_api::{
    self as zed, Result, SlashCommand, SlashCommandOutput, Worktree,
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
}

zed::register_extension!(ZinguaZedExtension);
