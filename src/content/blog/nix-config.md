---
title: "Why I Manage My Mac with Nix"
description: "Reflections on learning Nix, flakes, and nix-darwin to manage my macOS development environment."
pubDate: 2026-12-10
tags: ["nix", "macos", "dotfiles"]
---

I don't actually format or replace my Mac very often. Moving my setup to Nix was primarily a learning exercise to be more mindful of what software I install, how my development environment is put together, and having a reliable path for disaster recovery if things ever go sideways.

Using **nix-darwin**, **Home Manager**, and a **Nix Flake** turned out to be a great way to explore the ecosystem. Here is how the setup is structured and what I learned along the way.

---

## The Setup: Flakes, nix-darwin, and Home Manager

Instead of scattering configuration files across `~/.config`, the home directory itself, and accumulating random dot directories over time, everything is centralized in a single flake.

The responsibilities are split between system and user:

- **nix-darwin** handles system-level configuration (like enabling Touch ID for sudo, setting macOS defaults, and declaring Homebrew casks and App Store apps).
- **Home Manager** manages user-level dotfiles and tools (like Zsh, Git, and WezTerm).

Here is a look at how the flake ties the modules together:

```nix
outputs = { self, nixpkgs, nix-darwin, home-manager, ... }: {
  darwinConfigurations."MacBook-Pro" = nix-darwin.lib.darwinSystem {
    modules = [
      configuration
      home-manager.darwinModules.home-manager
      {
        home-manager.users.username = homeConfiguration;
      }
    ];
  };
};
```

---

## What I Learned Managing It

- **Mindfulness about software:** When every application and CLI tool has to be explicitly declared in code, you stop installing random binaries on a whim and become much more intentional about your toolchain.
- **Declarative vs. Imperative:** Shifting from running manual install commands to defining the desired system state takes some getting used to, but it makes dependencies and package choices transparent.
- **Rollbacks are reassuring:** Every time you run `darwin-rebuild switch`, Nix creates a generation. If an update breaks a tool, you can instantly fall back to a previous generation.
- **Inspectable updates:** Using `nvd` makes it easy to see package diffs before committing to an upgrade:
  ```sh
  nix build ".#darwinConfigurations.$HOST.system" -o result
  nvd diff /run/current-system ./result
  ```

It definitely has a learning curve, but treating your macOS configuration and dotfiles as code is a fascinating way to learn how the Nix ecosystem operates.
