/*  

  Made By Lenwy
  Base : Lenwy
  WhatsApp : wa.me/6283829814737
  Telegram : t.me/ilenwy
  Youtube : @Lenwy

  Channel : https://whatsapp.com/channel/0029VaGdzBSGZNCmoTgN2K0u

  Copy Code?, Recode?, Rename?, Reupload?, Reseller? Taruh Credit Ya :D

  Mohon Untuk Tidak Menghapus Watermark Di Dalam Kode Ini

*/

// Import Module
import "./len.js";
import "./database/Menu/LenwyMenu.js";

import fs from "fs";
import axios from "axios";
import sharp from "sharp";
import {
  downloadContentFromMessage,
  jidNormalizedUser,
  getContentType,
} from "@whiskeysockets/baileys";
import path from "path";

// Scrape
import Ai4Chat from "./scrape/Ai4Chat.js";

// Track Messages
const processedMessages = new Set();
const groupMetadataCache = new Map();

// Export Handler
export default async (lenwy, m, meta) => {
  const { body, mediaType, sender, pushname } = meta;
  const msg = m.messages[0];
  if (!msg.message) return;

  // Jangan Balas Pesan Sendiri (Bot)
  if (msg.key.fromMe) return;

  // Anti Double
  if (processedMessages.has(msg.key.id)) return;
  processedMessages.add(msg.key.id);
  setTimeout(() => processedMessages.delete(msg.key.id), 30000);

  // Default Quoted Lenwy
  const pplu = fs.readFileSync(globalThis.MenuImage); // Ganti Sesuai Keinginan
  const len = {
    key: {
      participant: `0@s.whatsapp.net`,
      ...(msg.chat ? { remoteJid: `status@broadcast` } : {}),
    },
    message: {
      contactMessage: {
        displayName: `${pushname}`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:XL;Lenwy,;;;\nFN: Lenwy V2.2\nitem1.TEL;waid=${
          sender.split("@")[0]
        }:+${sender.split("@")[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
        jpegThumbnail: pplu,
        thumbnail: pplu,
        sendEphemeral: true,
      },
    },
  };

  // Multi Prefix + Tanpa Prefix
  let usedPrefix = null;
  for (const pre of globalThis.prefix) {
    if (body.startsWith(pre)) {
      usedPrefix = pre;
      break;
    }
  }
  if (!usedPrefix && !globalThis.noprefix) return;

  const args = usedPrefix
    ? body.slice(usedPrefix.length).trim().split(" ")
    : body.trim().split(" ");

  const command = args.shift().toLowerCase();
  const q = args.join(" ");

  // Custom Reply
  const lenwyreply = (teks) =>
    lenwy.sendMessage(sender, { text: teks }, { quoted: len });
  const reactWait = () =>
    lenwy.sendMessage(sender, { react: { text: "⏳", key: msg.key } });
  const reactSuccess = () =>
    lenwy.sendMessage(sender, { react: { text: "✅", key: msg.key } });
  const reactError = () =>
    lenwy.sendMessage(sender, { react: { text: "❌", key: msg.key } });

  // Gambar Menu
  const MenuImage = fs.readFileSync(globalThis.MenuImage);

  // Deteksi Grup & Admin
  const isGroup = sender.endsWith("@g.us");
  let isAdmin = false;
  let isBotAdmin = false;

  if (isGroup) {
    let metadata = groupMetadataCache.get(sender);
    if (!metadata) {
      try {
        metadata = await lenwy.groupMetadata(sender);
        groupMetadataCache.set(sender, metadata);
      } catch (e) {
        console.error("Gagal mengambil metadata grup:", e);
      }
    }

    if (metadata) {
      const participants = metadata.participants;

      const userParticipant = participants.find(
        (p) => p.id === msg.key.participant
      );
      if (userParticipant) {
        isAdmin =
          userParticipant.admin === "admin" ||
          userParticipant.admin === "superadmin";
      }

      const botJid = jidNormalizedUser(lenwy.user.id);
      const botParticipant = participants.find((p) => p.id === botJid);

      if (botParticipant) {
        isBotAdmin =
          botParticipant.admin === "admin" ||
          botParticipant.admin === "superadmin";
      } else {
        try {
          await lenwy.groupUpdateSubject(sender, metadata.subject);
          isBotAdmin = true;
        } catch (e) {
          isBotAdmin = false;
        }
      }
    }
  }

  // Premium
  const premiumPath = path.join(
    process.cwd(),
    "WhatsApp",
    "database",
    "premium.json"
  );
  const premiumUsers = JSON.parse(fs.readFileSync(premiumPath, "utf8") || "[]");
  const isPremium = premiumUsers.includes(sender);

  const CreatorPath = path.join(
    process.cwd(),
    "WhatsApp",
    "database",
    "creator.json"
  );
  const isCreatorArray = JSON.parse(
    fs.readFileSync(CreatorPath, "utf8") || "[]"
  );
  const isLenwy = isCreatorArray.includes(sender);
  // Command Yang Diperbolehkan User Free
  const allowedPrivateCommands = [
    "menu",
    "aimenu",
    "downmenu",
    "downloadmenu",
    "ai",
    "tiktok",
    "admin",
    "group",
    "private",
    "panel",
    "tt",
    "ttdl",
    "brat",
    "generate",
  ];

  if (
    !isGroup &&
    !isPremium &&
    !isLenwy &&
    !allowedPrivateCommands.includes(command)
  ) {
    return lenwyreply(
      "⚠️ *Kamu Bukan User Premium!*\n\nKamu Hanya Bisa Menggunakan Fitur *Menu* Di Private Chat"
    );
  }

  switch (command) {
    case "menu":
      {
        await lenwy.sendMessage(
          sender,
          {
            image: MenuImage,
            caption: globalThis.lenwymenu,
            mentions: [sender],
          },
          { quoted: len }
        );
      }
      break;

    case "admin":
      {
        if (!isAdmin) return lenwyreply(globalThis.mess.admin);
        lenwyreply("🎁 *Kamu Adalah Admin*");
      }
      break;

    case "group":
      {
        if (!isGroup) return lenwyreply(globalThis.mess.group);
        lenwyreply("🎁 *Kamu Sedang Berada Di Dalam Grup*");
      }
      break;

    case "private":
      {
        if (isGroup) return lenwyreply(globalThis.mess.private);
        lenwyreply("🎁 *Kamu Sedang Berada Di Dalam Private Chat*");
      }
      break;

    // AI Menu =========================

    case "aimenu":
      {
        lenwyreply(globalThis.aimenu);
      }
      break;

    case "ai":
      {
        if (!q) return lenwyreply("☘️ *Contoh:* Ai Apa itu JavaScript?");
        await reactWait();
        try {
          const lenai = await Ai4Chat(q);
          await lenwyreply(`*Lenwy AI*\n\n${lenai}`);
          await reactSuccess();
        } catch (error) {
          console.error("Error:", error);
          await reactError();
          lenwyreply(globalThis.mess.error);
        }
      }
      break;

    // Download Menu =========================

    case "downmenu":
    case "downloadmenu":
      {
        lenwyreply(globalThis.downmenu);
      }
      break;

    case "tt":
    case "ttdl":
    case "tiktok":
      {
        if (!q) return lenwyreply("⚠ *Mana Link Tiktoknya?*");
        if (!q.includes("tiktok.com"))
          return lenwyreply("❌ *Link yang Anda berikan bukan link TikTok.*");

        await reactWait();

        try {
          const encodedUrl = encodeURIComponent(q.trim());
          const apiUrl = `https://api.fromscratch.web.id/v1/api/down/tiktok?url=${encodedUrl}`;

          const { data: response } = await axios.get(apiUrl);

          if (response.status !== 200 || !response.data?.no_watermark) {
            console.error("API TikTok Error Response:", response);
            await reactError();
            return lenwyreply(
              `❌ *Gagal mengunduh video TikTok:*\nStatus: ${
                response.message || "Data tidak ditemukan"
              }`
            );
          }

          const videoUrl = response.data.no_watermark;

          await lenwy.sendMessage(
            sender,
            {
              video: { url: videoUrl },
              caption: `*🎁 Lenwy Tiktok Downloader*\n*[+] Powered by api.fromscratch.web.id*`,
            },
            { quoted: len }
          ); //
          await reactSuccess();
        } catch (error) {
          console.error("Error TikTok DL via API:", error.message);
          await reactError();
          lenwyreply(
            `❌ *Gagal mengunduh video TikTok. Coba Link Lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    case "brat":
      {
        if (!q) return lenwyreply("⚠ *Masukkan teksnya ya!*");

        await reactWait();

        try {
          const encodedText = encodeURIComponent(q.trim());
          const apiUrl = `https://api.fromscratch.web.id/v1/api/generate/brat?text=${encodedText}`;

          const { data: response } = await axios.get(apiUrl, { timeout: 15000 });

          if (response.status !== 200 || !response.data) {
            console.error("API Brat Error Response:", response);
            await reactError();
            return lenwyreply(
              `❌ *Gagal membuat gambar Brat:*\nStatus: ${
                response.message || "Data tidak ditemukan"
              }`
            );
          }

          let imageApiUrl = response.data.imageUrl;
          if (response.data.source_website) {
            const apiImageUrl = new URL("/api", response.data.source_website);
            apiImageUrl.searchParams.set("text", q.trim());
            imageApiUrl = apiImageUrl.toString();
          }

          const { data: imageBuffer } = await axios.get(imageApiUrl, {
            headers: { "User-Agent": "Mozilla/5.0" },
            responseType: "arraybuffer",
            timeout: 20000,
          });
          const webpBuffer = await sharp(imageBuffer).webp().toBuffer();

          await lenwy.sendMessage(
            sender,
            {
              sticker: webpBuffer,
            },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error Brat via API:", error.message);
          await reactError();
          lenwyreply(
            `❌ *Gagal membuat gambar Brat. Coba teks lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    case "generate":
      {
        if (!q) return lenwyreply("⚠ *Masukkan promptnya ya!*");

        await reactWait();

        try {
          const encodedPrompt = encodeURIComponent(q.trim());
          const apiUrl = `https://magma-api.biz.id/edits/generate?prompt=${encodedPrompt}`;

          const { data: response } = await axios.get(apiUrl, { timeout: 20000 });

          if (!response?.status || !response.result?.image) {
            console.error("API Generate Error Response:", response);
            await reactError();
            return lenwyreply(
              `❌ *Gagal generate gambar:*\nStatus: ${
                response?.message || "Data tidak ditemukan"
              }`
            );
          }

          const base64Data = response.result.image.replace(
            /^data:image\/png;base64,/,
            ""
          );
          const imageBuffer = Buffer.from(base64Data, "base64");

          await lenwy.sendMessage(
            sender,
            {
              image: imageBuffer,
            },
            { quoted: len }
          );
          await reactSuccess();
        } catch (error) {
          console.error("Error Generate via API:", error.message);
          await reactError();
          lenwyreply(
            `❌ *Gagal generate gambar. Coba prompt lain.*\n*Detail Error:* ${error.message}`
          );
        }
      }
      break;

    default: {
      // Reply Pesan Tidak Dikenal
      // lenwyreply(globalThis.mess.default)
    }
  }
};
