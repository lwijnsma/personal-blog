---
title: "From Debian LXCs to NixOS"
description: "I moved my Proxmox LXC containers from Debian to NixOS."
pubDate: 2026-12-27
tags: ["nix", "nixos", "homelab", "proxmox", "terraform"]
---

My Homelab constisted of a pile of Debian LXC's VM's and a K3s cluster on Proxmox. I set each one up by hand, once, and then they quietly drifted. They got upgraded by AWX and Ansible, but i did not have a good way to rebuild after failure or to track changes and keep consistency on shared configuration.

So I rebuilt most of them as NixOS LXC containers, deployed with Terraform and Colmena.

What better time to do so than during the Christmas holidays.

---

## How it starts

OpenTofu creates the guests (LXCs and VMs) from one `terraform.tfvars`, registers them in NetBox, and writes a small `hosts.d/<name>.json` per host. The flake reads those files and builds a Colmena node for each, so IP, FQDN and VMID live in exactly one place. `just up <host>` deploys.

What moved over: While i was at is i moved Pi-Hole to Blocky since it is a blocking DNS resolver which is declaratiely configured like Nixos. Knot and kresd handle the authorative and plain resoling part of DNS, octoDNS syncs records from NetBox into Knot and Grafana, Prometheus and Gatus do monitoring, step-ca hands out certificates, and Paper runs a Minecraft server, FoundryVTT runs my virtual tabletop. these are all now NixOS containers. The few remaining Ubuntu and Debian hosts are still managed by Ansible, but they are mostly just a few services that need their own OS. Like UniFi OS, Home Assistant OS and Talos for my Kubernetes cluster which i will probably write about in another blog post.

---

## What I like

The biggest change is that a host is now a file instead of a bunch of files on a box and some ansible playbooks who when changing over time depend on previous changes unfortunately.

Shared stuff lives in one common module: SSH CA trust, firewall defaults, monitoring.

And updating everything is a breeze with`nix flake update`, `just validate`, `just deploy`.
Paper and FoundryVTT, which I version pin and need a file for their deploy because of the lack of updated nixpgs and some licencing issues, have a small script that fetches the new version and its hash and add it to the nixstore.

---

## What annoyed me

- **My Mac can't build for Linux.** It can evaluate the configs, but the builds happen on the target hosts or a seperate x86 builder host.
- **The Nix learning curve.** The language and its errors are rough at first, and some things, like computing download hashes and not being able to do everything on my Mac are a hassle somtimes.

---

## Was it worth it?

Yes. I have a much better overview of my hosts and their configuration, and can rebuild them from scratch in a few minutes. I can also easily add new hosts, and share configuration between them. The NixOS community is great, and the documentation is excellent. I am looking forward to learning more about NixOS and using it for more of my infrastructure.
