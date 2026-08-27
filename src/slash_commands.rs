use crate::linter;
use zed_extension_api::{
    SlashCommand, SlashCommandOutput, SlashCommandOutputSection, Worktree,
};

pub fn handle_slash_command(
    command: SlashCommand,
    args: Vec<String>,
    _worktree: Option<&Worktree>,
) -> Result<SlashCommandOutput, String> {
    match command.name.as_str() {
        "zingua" | "zingua-audit" => {
            let target_dir = args.get(0).map(|s| s.as_str()).unwrap_or("locales");
            let text = format!(
                "# 🌍 ZinguaZed Localization Audit\n\n- **Target Directory**: `{}`\n- **Base Language**: `en.json`\n\n👉 *Run full workspace audit with CLI: `zinguazed audit {}`*",
                target_dir, target_dir
            );

            let len = text.len();
            Ok(SlashCommandOutput {
                text,
                sections: vec![SlashCommandOutputSection {
                    range: (0..len).into(),
                    label: "ZinguaZed Audit".to_string(),
                }],
            })
        }
        "zingua-translate" => {
            if args.len() < 2 {
                return Err("Usage: /zingua-translate <target_lang> <text> (e.g. /zingua-translate es \"Welcome {name}\")".to_string());
            }
            let target_lang = &args[0];
            let text_to_trans = args[1..].join(" ");
            let placeholders = linter::extract_placeholders(&text_to_trans);

            let mut out = format!("# 🌍 ZinguaZed Translation -> {}\n\n", target_lang.to_uppercase());
            out.push_str(&format!("- **Original**: `{}`\n", text_to_trans));
            if !placeholders.is_empty() {
                out.push_str(&format!("- **Preserved Placeholders**: `{}`\n", placeholders.join("`, `")));
            }
            out.push_str(&format!("\n👉 *Translate with CLI: `zinguazed translate {} \"{}\"`*", target_lang, text_to_trans));

            let len = out.len();
            Ok(SlashCommandOutput {
                text: out,
                sections: vec![SlashCommandOutputSection {
                    range: (0..len).into(),
                    label: format!("Translate -> {}", target_lang),
                }],
            })
        }
        "zingua-sync" => {
            let text = "# 🔄 ZinguaZed Locale Synchronizer\n\nSynchronizes missing keys from base `en.json` to all target locale files (`es.json`, `fr.json`, `de.json`, `ur.json`, `ja.json`).\n\n👉 *Run sync with CLI: `zinguazed sync locales/`*";
            let len = text.len();
            Ok(SlashCommandOutput {
                text: text.to_string(),
                sections: vec![SlashCommandOutputSection {
                    range: (0..len).into(),
                    label: "Locale Sync".to_string(),
                }],
            })
        }
        "zingua-lint" => {
            let text = "# 🛡️ ZinguaZed Placeholder Linter\n\nScans all translation files for missing or mutated placeholder variables (`{name}`, `%s`, `{{count}}`, `$var`).\n\n👉 *Run linter with CLI: `zinguazed lint locales/`*";
            let len = text.len();
            Ok(SlashCommandOutput {
                text: text.to_string(),
                sections: vec![SlashCommandOutputSection {
                    range: (0..len).into(),
                    label: "Placeholder Linter".to_string(),
                }],
            })
        }
        other => Err(format!("Unknown ZinguaZed command: /{}", other)),
    }
}
