/*  

  Made By Bloods
  Base : Bloods
  WhatsApp : wa.me/6285382941480
  GitHUb : github.com/Haisyam
  Email: bloods@vgmail.my.id

  Website : https://haisyam.my.id

  Copy Code?, Recode?, Rename?, Reupload?, Reseller? Taruh Credit Ya :D

  Mohon Untuk Tidak Menghapus Watermark Di Dalam Kode Ini

*/

import chalk from "chalk";
import figlet from "figlet";
import { promisify } from "util";

const terminalWidth = process.stdout.columns;
const maxWidth = Math.min(terminalWidth, 50);

// Konfigurasi Bot
const config = {
  whatsapp: true,
  telegram: false, // Tahap Pengembangan, Belum Bisa Digunakan
};

// Fungsi utama
(async () => {
  try {
    if (config.whatsapp) {
      console.log(chalk.green.bold("\n🎁  Menjalankan Bloods Bot WhatsApp"));
      const { default: startWhatsApp } = await import("./WhatsApp/index.js");
      startWhatsApp(); // Jika kamu export default fungsi
    } else {
      console.log(
        chalk.red.bold("\n❌  Bot WhatsApp Dinonaktifkan Di BloodsSet.js")
      );
    }

    if (config.telegram) {
      console.log(chalk.green.bold("\n🎁  Menjalankan Bloods Bot Telegram"));
      const { default: startTelegram } = await import("./Telegram/index.js");
      startTelegram();
    } else {
      console.log(
        chalk.red.bold("\n❌  Bot Telegram Dinonaktifkan Di BloodsSet.js\n")
      );
    }

    const asyncFiglet = promisify(figlet.text);
    const logo = await asyncFiglet("Bloods", {
      font: "ANSI Shadow",
      horizontalLayout: "default",
      verticalLayout: "default",
      width: maxWidth,
      whitespaceBreak: false,
    });

    console.log(chalk.blue.bold(logo));

    console.log(
      chalk.white.bold(`${chalk.green.bold("📃  Informasi :")}         
✉️  Script Bloods Rebuild
✉️  Author : Bloods
✉️  Gmail : bloods@vgmail.my.id
✉️  Instagram : mhmdkhrzmi
🎁  Base : Bloods

${chalk.green.bold("🎁  Keep Bloods :D")}\n`)
    );
  } catch (err) {
    console.error(
      chalk.red.bold("\n⚠️  Terjadi Kesalahan : " + err.message + "\n")
    );
  }
})();
