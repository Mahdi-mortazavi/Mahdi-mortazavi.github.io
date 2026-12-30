---
title: How to share your phone's internet, and its VPN, with a Windows PC
date: 2026-12-30
summary: Hotspot and USB tethering usually leave the phone's VPN behind. Here is why, what to do about it without root, and where the limits are.
tags: [relay, networking, WireGuard]
cover: /images/blog/share-phone-vpn-with-pc.webp
coverAlt: Relay on an Android phone, showing one connected PC and its pairing code
---

Your phone is online through a VPN. You turn on the hotspot, connect the laptop, and the laptop goes online without the VPN. Nothing is broken. That is how tethering normally works.

## Why the VPN stays on the phone

On Android, a VPN app captures the traffic of the apps on the phone. A laptop on the hotspot is not an app. Its traffic is forwarded by the system, and it usually leaves through the mobile connection directly, beside the VPN instead of through it.

The usual workaround is a proxy app: it runs on the phone as an ordinary app, so its traffic does go through the VPN, and you point the PC at it. That works for a browser. It does not work for the games, calls and installers that ignore proxy settings.

## Turning the PC into one more app

[Relay](/p/relay/) starts from the same idea and carries it down a layer. The phone runs a small WireGuard endpoint as a normal app. The PC runs a WireGuard client that routes the whole system through it. As far as the phone is concerned, everything the PC does is now traffic from one app, so the VPN picks it up like any other.

Because it is a tunnel and not a proxy, it carries TCP and UDP for every program on the PC, with nothing to configure in each one.

## Setting it up

You need Android 8 or later and Windows 10 or 11. No root, and no account.

1. Install Relay on the [phone and the PC](https://github.com/Mahdi-mortazavi/relay/releases/latest).
2. Make sure the two can reach each other: the same Wi-Fi, the phone's hotspot or a USB cable.
3. On the phone, tap **Start Sharing**.
4. On the PC, click your phone in the list, or type the two digits it shows.
5. On the phone, tap **Allow**.

If the PC has no internet yet, open **Settings → Connection → Put Relay on a PC** on the phone. It fetches the installer and gives the PC an address to open it from.

## If the VPN app is strict

Most VPN apps need nothing more. Some do:

| Your VPN app | What to do |
| --- | --- |
| Has "local network access" or "LAN access" | Turn it on |
| Has a per-app list or a proxy-only mode | Exclude Relay or switch to proxy-only, then restart the VPN |
| Has neither, or Android's "Block connections without VPN" is on | Use Relay's helper, in **Settings → VPN help** |

The helper is a small part of Relay that carries only the PC's connection past the VPN's block. The PC's traffic still leaves through the VPN.

## What it can't do yet

- Some VPN apps carry only web traffic and let UDP out through the phone's own connection, so WebRTC can show your real address. **Check the connection** on the PC finds this, and **Block what a VPN may let out** stops it.
- The helper has been confirmed on one real phone, a Samsung Galaxy A73. Everything else ran on emulators with a test VPN. The [compatibility notes](https://github.com/Mahdi-mortazavi/relay/blob/main/docs/vpn-compat.md) list what is proved and what is not.
- The Windows installer is not code-signed, so SmartScreen will warn you. Every release carries a `SHA256SUMS.txt` you can check the file against.
- There is no Linux or macOS client yet.

If your VPN app doesn't work with it, [tell me which one](https://github.com/Mahdi-mortazavi/relay/issues/new/choose). Reports from real phones are what the project needs most.
