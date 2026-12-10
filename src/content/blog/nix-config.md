---
title: "Why I Manage My Mac with Nix"
description: "How I manage my Mac with nix-darwin and Home Manager, and which parts turned out to be useful in daily use."
pubDate: 2026-12-10
tags: ["nix", "nix-darwin", "home-manager", "macos", "dotfiles"]
repo: "https://github.com/lwijnsma/nixos-darwin-flake"
---

I don't format or replace my Mac very often, so I didn't move to Nix to get a clean start. I did it mostly to learn Nix, to know exactly what is installed on my machine, and to have the whole setup in a git repo that I can apply again if something goes wrong.

I use [nix-darwin](https://github.com/nix-darwin/nix-darwin), [Home Manager](https://github.com/nix-community/home-manager) and a single flake.

## How it's set up

Everything lives in one `flake.nix`, instead of being spread over `~/.config`, my home directory and the dot directories that pile up over time. The config consists of two modules:

- **nix-darwin** handles the system: Touch ID for sudo, the firewall, Dock and trackpad defaults, Nix garbage collection, and Homebrew. Command-line tools like `kubectl`, `uv`, `opentofu` and `sops` come from nixpkgs through it.
- **Home Manager** handles my user environment, with config that usually lives in `~/.config`.

```nix
inputs = {
  nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  nix-darwin = {
    url = "github:nix-darwin/nix-darwin/master";
    inputs.nixpkgs.follows = "nixpkgs";
  };
  home-manager = {
    url = "github:nix-community/home-manager";
    inputs.nixpkgs.follows = "nixpkgs";
  };
};
```

## One list of everything

Every package, cask and App Store app is in the config, so I can see what's on the machine by reading a file. Adding something means writing it down. This keeps the system cleaner than when I ran `brew install` whenever I needed to install a new package.

The Homebrew part looks like this (shortened):

```nix
homebrew = {
  enable = true;
  greedyCasks = true;
  onActivation = {
    autoUpdate = true;
    upgrade = true;
    cleanup = "zap";
  };
  masApps = {
    "Bitwarden" = 1352778147;
    "Tailscale" = 1475387142;
  };
  brews = [ "glab" ];
  casks = [ "firefox" "signal" "zed" ];
};
```

`cleanup = "zap"` makes the list the source of truth: anything Homebrew has installed that isn't in it is removed on the next switch.

## Updates

Updating takes much less time now. Nix packages, Homebrew and App Store apps are all declared in the same place. With `upgrade = true`, a rebuild also upgrades the Homebrew packages and the App Store apps.

I wrapped it in a small script, `upgrade.sh`. This is the core of it:

```sh
nix flake update "$@"
nix build ".#darwinConfigurations.$HOST.system" -o result
nvd diff /run/current-system ./result

read -rp "Switch? [y/N] " answer
# if the answer isn't "y", restore flake.lock and stop
sudo darwin-rebuild switch --flake ".#$HOST"
```

`./upgrade.sh` updates all inputs, and `./upgrade.sh nixpkgs` updates only nixpkgs.

`nvd` shows the Nix packages in the currently running system and compares them with the new build, so I see which packages change before applying anything.

## What I don't use

Rollbacks. Every `darwin-rebuild switch` creates a generation I could go back to, but in practice I almost never do. Most of the time I just remove tools I no longer need.

Mostly I use it to update everything in one go and to see what's on my Mac.
