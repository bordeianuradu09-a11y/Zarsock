import {
  Client,
  Collection,
  EmbedBuilder,
  GatewayIntentBits,
  PermissionFlagsBits,
  Partials,
  ActivityType,
  type Message,
  type GuildMember,
  type TextChannel,
} from "discord.js";
import { logger } from "../lib/logger";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface BotCommand {
  name: string;
  description: string;
  aliases?: string[];
  usage?: string;
  category?: string;
  execute: (message: Message, args: string[], client: BotClient) => Promise<void>;
}

export class BotClient extends Client {
  public commands: Collection<string, BotCommand> = new Collection();
  public aliases: Collection<string, string> = new Collection();
  public prefix = "+";

  constructor() {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
      ],
      partials: [Partials.Channel, Partials.Message, Partials.Reaction],
    });
  }
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function parseDuration(str: string): number | null {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const n = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return n * (multipliers[unit] ?? 0);
}

// ─────────────────────────────────────────────
// Commands
// ─────────────────────────────────────────────

const commands: BotCommand[] = [
  // ── Général ──────────────────────────────────
  {
    name: "help",
    description: "Affiche la liste de toutes les commandes disponibles",
    aliases: ["h", "aide"],
    usage: "+help [commande]",
    category: "Général",
    async execute(message, args, client) {
      if (args[0]) {
        const cmd =
          client.commands.get(args[0].toLowerCase()) ??
          client.commands.get(client.aliases.get(args[0].toLowerCase()) ?? "");
        if (!cmd) { await message.reply(`❌ Commande \`${args[0]}\` introuvable.`); return; }
        const embed = new EmbedBuilder()
          .setColor(0x5865f2)
          .setTitle(`📖 Commande : ${client.prefix}${cmd.name}`)
          .setDescription(cmd.description)
          .addFields(
            { name: "Utilisation", value: `\`${cmd.usage ?? client.prefix + cmd.name}\``, inline: true },
            { name: "Aliases", value: cmd.aliases?.map((a) => `\`${a}\``).join(", ") || "Aucun", inline: true },
          )
          .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });
        await message.reply({ embeds: [embed] }); return;
      }

      const categories: Record<string, BotCommand[]> = {};
      for (const cmd of client.commands.values()) {
        const cat = cmd.category ?? "Général";
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(cmd);
      }

      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("📚 Liste des commandes — iHorizon")
        .setDescription(`Préfixe : \`${client.prefix}\`  •  Tape \`+help <commande>\` pour plus de détails.`)
        .setThumbnail(client.user?.displayAvatarURL() ?? null)
        .setTimestamp()
        .setFooter({ text: `${client.commands.size} commandes disponibles`, iconURL: client.user?.displayAvatarURL() });

      for (const [cat, cmds] of Object.entries(categories)) {
        embed.addFields({ name: cat, value: cmds.map((c) => `\`${client.prefix}${c.name}\``).join("  ") });
      }
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "botinfo",
    description: "Affiche les informations du bot",
    aliases: ["bot", "info", "about"],
    usage: "+botinfo",
    category: "Général",
    async execute(message, _args, client) {
      const uptime = process.uptime();
      const days = Math.floor(uptime / 86400);
      const hours = Math.floor((uptime % 86400) / 3600);
      const minutes = Math.floor((uptime % 3600) / 60);
      const seconds = Math.floor(uptime % 60);
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`🤖 ${client.user?.tag}`)
        .setThumbnail(client.user?.displayAvatarURL({ size: 256 }) ?? null)
        .addFields(
          { name: "📛 Nom", value: client.user?.username ?? "N/A", inline: true },
          { name: "🆔 ID", value: `\`${client.user?.id}\``, inline: true },
          { name: "⚙️ discord.js", value: "v14", inline: true },
          { name: "🟢 Node.js", value: process.version, inline: true },
          { name: "🏠 Serveurs", value: `${client.guilds.cache.size}`, inline: true },
          { name: "👥 Utilisateurs", value: `${client.users.cache.size}`, inline: true },
          { name: "📂 Commandes", value: `${client.commands.size}`, inline: true },
          { name: "⏱️ Uptime", value: `${days}j ${hours}h ${minutes}m ${seconds}s`, inline: true },
          { name: "💾 Mémoire", value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Bot • Fait avec ❤️", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "invite",
    description: "Obtiens le lien d'invitation du bot",
    aliases: ["inv"],
    usage: "+invite",
    category: "Général",
    async execute(message, _args, client) {
      const inviteUrl = `https://discord.com/api/oauth2/authorize?client_id=${client.user?.id}&permissions=8&scope=bot%20applications.commands`;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("📨 Inviter le bot")
        .setDescription(`Clique sur le lien ci-dessous pour m'ajouter à ton serveur !\n\n[**🔗 Lien d'invitation**](${inviteUrl})`)
        .setThumbnail(client.user?.displayAvatarURL() ?? null)
        .setTimestamp()
        .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  // ── Utilitaire ────────────────────────────────
  {
    name: "ping",
    description: "Affiche la latence du bot et de l'API Discord",
    aliases: ["latence", "pong"],
    usage: "+ping",
    category: "Utilitaire",
    async execute(message, _args, client) {
      const sent = await message.reply("🏓 Calcul en cours...");
      const latency = sent.createdTimestamp - message.createdTimestamp;
      const apiPing = Math.round(client.ws.ping);
      const embed = new EmbedBuilder()
        .setColor(latency < 100 ? 0x57f287 : latency < 200 ? 0xfee75c : 0xed4245)
        .setTitle("🏓 Pong !")
        .addFields(
          { name: "⏱️ Latence bot", value: `\`${latency}ms\``, inline: true },
          { name: "💡 Latence API", value: `\`${apiPing}ms\``, inline: true },
        )
        .setTimestamp();
      await sent.edit({ content: "", embeds: [embed] });
    },
  },

  {
    name: "userinfo",
    description: "Affiche les informations d'un utilisateur",
    aliases: ["ui", "whois", "user"],
    usage: "+userinfo [@utilisateur]",
    category: "Utilitaire",
    async execute(message, args, _client) {
      const target: GuildMember | undefined =
        message.mentions.members?.first() ??
        (message.guild?.members.cache.get(args[0]) as GuildMember | undefined) ??
        (message.member as GuildMember);
      if (!target) { await message.reply("❌ Utilisateur introuvable."); return; }
      const roles = target.roles.cache
        .filter((r) => r.id !== message.guild?.id)
        .map((r) => r.toString()).slice(0, 10).join(", ") || "Aucun";
      const embed = new EmbedBuilder()
        .setColor(target.displayHexColor === "#000000" ? 0x5865f2 : target.displayColor)
        .setTitle(`👤 ${target.user.tag}`)
        .setThumbnail(target.user.displayAvatarURL({ size: 256 }))
        .addFields(
          { name: "🆔 ID", value: `\`${target.id}\``, inline: true },
          { name: "🤖 Bot", value: target.user.bot ? "Oui" : "Non", inline: true },
          { name: "📅 Compte créé", value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:R>`, inline: true },
          { name: "📥 A rejoint", value: `<t:${Math.floor((target.joinedTimestamp ?? 0) / 1000)}:R>`, inline: true },
          { name: `🎭 Rôles (${target.roles.cache.size - 1})`, value: roles },
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "serverinfo",
    description: "Affiche les informations du serveur",
    aliases: ["si", "server", "guild"],
    usage: "+serverinfo",
    category: "Utilitaire",
    async execute(message, _args, client) {
      const guild = message.guild;
      if (!guild) { await message.reply("❌ Serveur uniquement."); return; }
      await guild.members.fetch();
      const bots = guild.members.cache.filter((m) => m.user.bot).size;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`🏠 ${guild.name}`)
        .setThumbnail(guild.iconURL({ size: 256 }) ?? null)
        .addFields(
          { name: "🆔 ID", value: `\`${guild.id}\``, inline: true },
          { name: "👑 Propriétaire", value: `<@${guild.ownerId}>`, inline: true },
          { name: "📅 Créé", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
          { name: "👥 Membres", value: `👤 ${guild.memberCount - bots} humains  🤖 ${bots} bots`, inline: true },
          { name: "💬 Salons", value: `📝 ${guild.channels.cache.filter((c) => c.type === 0).size} texte  🔊 ${guild.channels.cache.filter((c) => c.type === 2).size} vocal`, inline: true },
          { name: "😀 Emojis", value: `${guild.emojis.cache.size}`, inline: true },
          { name: "🎭 Rôles", value: `${guild.roles.cache.size}`, inline: true },
          { name: "🚀 Boosts", value: `${guild.premiumSubscriptionCount ?? 0} (Niveau ${guild.premiumTier})`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "avatar",
    description: "Affiche l'avatar d'un utilisateur",
    aliases: ["av", "pfp", "photo"],
    usage: "+avatar [@utilisateur]",
    category: "Utilitaire",
    async execute(message, args, _client) {
      const user =
        message.mentions.users.first() ??
        (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null) ??
        message.author;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`🖼️ Avatar de ${user.tag}`)
        .setImage(user.displayAvatarURL({ size: 1024 }))
        .addFields({ name: "Liens", value: `[PNG](${user.displayAvatarURL({ size: 1024, extension: "png" })}) • [JPG](${user.displayAvatarURL({ size: 1024, extension: "jpg" })}) • [WEBP](${user.displayAvatarURL({ size: 1024, extension: "webp" })})` })
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "roleinfo",
    description: "Affiche les informations d'un rôle",
    aliases: ["ri", "role"],
    usage: "+roleinfo @role",
    category: "Utilitaire",
    async execute(message, args, client) {
      if (!message.guild) return;
      const role = message.mentions.roles.first() ??
        message.guild.roles.cache.find((r) => r.name.toLowerCase() === args.join(" ").toLowerCase());
      if (!role) { await message.reply("❌ Rôle introuvable. Ex : `+roleinfo @Modérateur`"); return; }
      const embed = new EmbedBuilder()
        .setColor(role.color || 0x5865f2)
        .setTitle(`🎭 Rôle : ${role.name}`)
        .addFields(
          { name: "🆔 ID", value: `\`${role.id}\``, inline: true },
          { name: "🎨 Couleur", value: role.hexColor, inline: true },
          { name: "📌 Mentionnable", value: role.mentionable ? "Oui" : "Non", inline: true },
          { name: "📌 Affiché séparément", value: role.hoist ? "Oui" : "Non", inline: true },
          { name: "👥 Membres", value: `${role.members.size}`, inline: true },
          { name: "📅 Créé", value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true },
          { name: "📍 Position", value: `${role.position}`, inline: true },
          { name: "🤖 Intégration", value: role.managed ? "Oui" : "Non", inline: true },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "say",
    description: "Fait dire quelque chose au bot",
    aliases: ["echo", "parle"],
    usage: "+say <message>",
    category: "Utilitaire",
    async execute(message, args, _client) {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
        await message.reply("❌ Permission manquante : Gérer les messages."); return;
      }
      const text = args.join(" ");
      if (!text) { await message.reply("❌ Indique un message. Ex : `+say Bonjour !`"); return; }
      await message.delete().catch(() => null);
      await message.channel.send(text);
    },
  },

  {
    name: "embed",
    description: "Envoie un message embed personnalisé",
    aliases: ["announce"],
    usage: "+embed <titre> | <description>",
    category: "Utilitaire",
    async execute(message, args, _client) {
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
        await message.reply("❌ Permission manquante : Gérer les messages."); return;
      }
      const parts = args.join(" ").split("|");
      const title = parts[0]?.trim();
      const description = parts[1]?.trim();
      if (!title || !description) { await message.reply("❌ Format : `+embed Titre | Description`"); return; }
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(title)
        .setDescription(description)
        .setTimestamp()
        .setFooter({ text: `Annonce par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() });
      await message.delete().catch(() => null);
      await message.channel.send({ embeds: [embed] });
    },
  },

  // ── Modération ────────────────────────────────
  {
    name: "kick",
    description: "Expulse un membre du serveur",
    aliases: ["expulser"],
    usage: "+kick @utilisateur [raison]",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.KickMembers)) {
        await message.reply("❌ Permission manquante : Expulser des membres."); return;
      }
      if (!message.guild.members.me?.permissions.has(PermissionFlagsBits.KickMembers)) {
        await message.reply("❌ Je n'ai pas la permission d'expulser."); return;
      }
      const target = message.mentions.members?.first() as GuildMember | undefined;
      if (!target) { await message.reply("❌ Mentionne un utilisateur. Ex : `+kick @user raison`"); return; }
      if (!target.kickable) { await message.reply("❌ Je ne peux pas expulser cet utilisateur."); return; }
      const reason = args.slice(1).join(" ") || "Aucune raison fournie";
      await target.kick(reason);
      const embed = new EmbedBuilder()
        .setColor(0xed4245).setTitle("👢 Membre expulsé")
        .addFields(
          { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
          { name: "Modérateur", value: message.author.tag, inline: true },
          { name: "Raison", value: reason },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "ban",
    description: "Bannit un membre du serveur",
    aliases: ["bannir"],
    usage: "+ban @utilisateur [raison]",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.BanMembers)) {
        await message.reply("❌ Permission manquante : Bannir des membres."); return;
      }
      if (!message.guild.members.me?.permissions.has(PermissionFlagsBits.BanMembers)) {
        await message.reply("❌ Je n'ai pas la permission de bannir."); return;
      }
      const target = message.mentions.members?.first() as GuildMember | undefined;
      if (!target) { await message.reply("❌ Mentionne un utilisateur. Ex : `+ban @user raison`"); return; }
      if (!target.bannable) { await message.reply("❌ Je ne peux pas bannir cet utilisateur."); return; }
      const reason = args.slice(1).join(" ") || "Aucune raison fournie";
      await target.ban({ reason, deleteMessageSeconds: 86400 });
      const embed = new EmbedBuilder()
        .setColor(0xed4245).setTitle("🔨 Membre banni")
        .addFields(
          { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
          { name: "Modérateur", value: message.author.tag, inline: true },
          { name: "Raison", value: reason },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "mute",
    description: "Rend muet un membre temporairement",
    aliases: ["timeout", "tm"],
    usage: "+mute @utilisateur <durée: 1s/1m/1h/1d> [raison]",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        await message.reply("❌ Permission manquante : Modérer des membres."); return;
      }
      const target = message.mentions.members?.first() as GuildMember | undefined;
      if (!target) { await message.reply("❌ Mentionne un utilisateur. Ex : `+mute @user 10m spam`"); return; }
      const durationStr = args[1];
      if (!durationStr) { await message.reply("❌ Indique une durée. Ex : `+mute @user 10m`"); return; }
      const duration = parseDuration(durationStr);
      if (!duration) { await message.reply("❌ Durée invalide. Utilise : `10s`, `5m`, `2h`, `1d`"); return; }
      if (duration > 28 * 24 * 3600000) { await message.reply("❌ Durée max : 28 jours."); return; }
      const reason = args.slice(2).join(" ") || "Aucune raison fournie";
      await target.timeout(duration, reason);
      const untilTs = Math.floor((Date.now() + duration) / 1000);
      const embed = new EmbedBuilder()
        .setColor(0xfee75c).setTitle("🔇 Membre muté")
        .addFields(
          { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
          { name: "Modérateur", value: message.author.tag, inline: true },
          { name: "Durée", value: durationStr, inline: true },
          { name: "Fin du mute", value: `<t:${untilTs}:R>`, inline: true },
          { name: "Raison", value: reason },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "clear",
    description: "Supprime un nombre de messages dans le salon (1-100)",
    aliases: ["purge", "clean", "prune"],
    usage: "+clear <nombre>",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
        await message.reply("❌ Permission manquante : Gérer les messages."); return;
      }
      const amount = parseInt(args[0]);
      if (isNaN(amount) || amount < 1 || amount > 100) {
        await message.reply("❌ Indique un nombre entre **1** et **100**. Ex : `+clear 10`"); return;
      }
      await message.delete().catch(() => null);
      const channel = message.channel as TextChannel;
      const deleted = await channel.bulkDelete(amount, true);
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setDescription(`🗑️ **${deleted.size}** message(s) supprimé(s) par ${message.author}.`)
        .setTimestamp()
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      const reply = await channel.send({ embeds: [embed] });
      setTimeout(() => reply.delete().catch(() => null), 5000);
    },
  },

  {
    name: "warn",
    description: "Avertit un membre",
    aliases: ["avertir", "w"],
    usage: "+warn @utilisateur <raison>",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        await message.reply("❌ Permission manquante : Modérer des membres."); return;
      }
      const target = message.mentions.members?.first() as GuildMember | undefined;
      if (!target) { await message.reply("❌ Mentionne un utilisateur. Ex : `+warn @user raison`"); return; }
      const reason = args.slice(1).join(" ");
      if (!reason) { await message.reply("❌ Indique une raison. Ex : `+warn @user Spam répété`"); return; }
      try {
        await target.user.send(`⚠️ Tu as été averti sur **${message.guild.name}** pour : **${reason}**`);
      } catch { /* DM fermés */ }
      const embed = new EmbedBuilder()
        .setColor(0xfee75c).setTitle("⚠️ Membre averti")
        .addFields(
          { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
          { name: "Modérateur", value: message.author.tag, inline: true },
          { name: "Raison", value: reason },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "unban",
    description: "Débannit un utilisateur par son ID",
    aliases: ["débannir"],
    usage: "+unban <user_id> [raison]",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.BanMembers)) {
        await message.reply("❌ Permission manquante : Bannir des membres."); return;
      }
      const userId = args[0];
      if (!userId) { await message.reply("❌ Donne l'ID de l'utilisateur. Ex : `+unban 123456789 raison`"); return; }
      const reason = args.slice(1).join(" ") || "Aucune raison fournie";
      try {
        await message.guild.bans.remove(userId, reason);
        const embed = new EmbedBuilder()
          .setColor(0x57f287).setTitle("✅ Utilisateur débanni")
          .addFields(
            { name: "ID", value: `\`${userId}\``, inline: true },
            { name: "Modérateur", value: message.author.tag, inline: true },
            { name: "Raison", value: reason },
          )
          .setTimestamp()
          .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
        await message.reply({ embeds: [embed] });
      } catch {
        await message.reply("❌ Utilisateur introuvable dans les bans ou ID invalide.");
      }
    },
  },

  {
    name: "slowmode",
    description: "Définit le mode lent d'un salon (0 = désactiver)",
    aliases: ["slow", "ratelimit"],
    usage: "+slowmode <secondes>",
    category: "Modération",
    async execute(message, args, client) {
      if (!message.guild) return;
      if (!message.member?.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await message.reply("❌ Permission manquante : Gérer les salons."); return;
      }
      const seconds = parseInt(args[0]);
      if (isNaN(seconds) || seconds < 0 || seconds > 21600) {
        await message.reply("❌ Valeur entre 0 et 21600 secondes. Ex : `+slowmode 5`"); return;
      }
      const channel = message.channel as TextChannel;
      await channel.setRateLimitPerUser(seconds);
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setDescription(seconds === 0 ? "✅ Mode lent **désactivé**." : `⏱️ Mode lent défini à **${seconds}s**.`)
        .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  // ── Fun ───────────────────────────────────────
  {
    name: "8ball",
    description: "Pose une question à la boule magique",
    aliases: ["boule", "magic", "8b"],
    usage: "+8ball <question>",
    category: "Fun",
    async execute(message, args, client) {
      const RESPONSES = [
        { text: "C'est certain.", positive: true }, { text: "Oui, sans aucun doute.", positive: true },
        { text: "Tu peux compter dessus.", positive: true }, { text: "Absolument !", positive: true },
        { text: "Je dirais que oui.", positive: true }, { text: "Les signes pointent vers oui.", positive: true },
        { text: "Très probablement.", positive: true }, { text: "Les perspectives sont favorables.", positive: true },
        { text: "Essaie à nouveau plus tard.", positive: false }, { text: "Je ne peux pas te répondre maintenant.", positive: false },
        { text: "Il vaut mieux ne pas prédire ça.", positive: false }, { text: "Ma réponse est non.", positive: false },
        { text: "Très douteux.", positive: false }, { text: "Non.", positive: false },
        { text: "Je ne le pense pas.", positive: false }, { text: "Mes sources disent non.", positive: false },
        { text: "Ne compte pas là-dessus.", positive: false }, { text: "Les perspectives ne sont pas bonnes.", positive: false },
      ];
      const question = args.join(" ");
      if (!question) { await message.reply("❌ Pose une question ! Ex : `+8ball Vais-je gagner ?`"); return; }
      const response = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
      const embed = new EmbedBuilder()
        .setColor(response.positive ? 0x57f287 : 0xed4245).setTitle("🎱 La Boule Magique")
        .addFields({ name: "❓ Question", value: question }, { name: "🔮 Réponse", value: response.text })
        .setTimestamp()
        .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "coinflip",
    description: "Lance une pièce (pile ou face)",
    aliases: ["cf", "flip", "pile"],
    usage: "+coinflip",
    category: "Fun",
    async execute(message, _args, client) {
      const result = Math.random() < 0.5 ? "Pile !" : "Face !";
      const embed = new EmbedBuilder()
        .setColor(0xfee75c).setTitle("🪙 Lancer de pièce").setDescription(`**Résultat : 🪙 ${result}**`)
        .setTimestamp()
        .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "dice",
    description: "Lance un dé (1-6 par défaut, ou jusqu'à 100)",
    aliases: ["de", "roll", "dé"],
    usage: "+dice [faces]",
    category: "Fun",
    async execute(message, args, client) {
      const faces = Math.min(parseInt(args[0]) || 6, 100);
      const result = Math.floor(Math.random() * faces) + 1;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2).setTitle(`🎲 Dé à ${faces} faces`)
        .setDescription(`**Résultat : ${result}**`)
        .setTimestamp()
        .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "poll",
    description: "Crée un sondage rapide (oui/non) ou à choix multiples",
    aliases: ["vote", "sondage"],
    usage: "+poll <question> | [choix1] | [choix2]...",
    category: "Fun",
    async execute(message, args, _client) {
      const parts = args.join(" ").split("|").map((p) => p.trim()).filter(Boolean);
      if (parts.length === 0) { await message.reply("❌ Format : `+poll Question | Choix A | Choix B`"); return; }
      const EMOJIS = ["1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣","9️⃣","🔟"];
      await message.delete().catch(() => null);
      const embed = new EmbedBuilder()
        .setColor(0x5865f2).setTitle("📊 Sondage")
        .setDescription(`**${parts[0]}**`)
        .setTimestamp()
        .setFooter({ text: `Sondage par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() });
      const choices = parts.slice(1);
      if (choices.length >= 2) {
        embed.addFields({ name: "Choix", value: choices.slice(0, 10).map((c, i) => `${EMOJIS[i]} ${c}`).join("\n") });
      }
      const poll = await message.channel.send({ embeds: [embed] });
      if (choices.length >= 2) {
        for (let i = 0; i < Math.min(choices.length, 10); i++) await poll.react(EMOJIS[i]);
      } else {
        await poll.react("✅"); await poll.react("❌");
      }
    },
  },

  {
    name: "rps",
    description: "Pierre, feuille, ciseaux contre le bot",
    aliases: ["pfc", "pileface"],
    usage: "+rps <pierre|feuille|ciseaux>",
    category: "Fun",
    async execute(message, args, client) {
      const choices = ["pierre", "feuille", "ciseaux"];
      const emojis: Record<string, string> = { pierre: "🪨", feuille: "📄", ciseaux: "✂️" };
      const wins: Record<string, string> = { pierre: "ciseaux", feuille: "pierre", ciseaux: "feuille" };
      const userChoice = args[0]?.toLowerCase();
      if (!choices.includes(userChoice)) {
        await message.reply("❌ Choisis : `pierre`, `feuille` ou `ciseaux`. Ex : `+rps pierre`"); return;
      }
      const botChoice = choices[Math.floor(Math.random() * 3)];
      let result = "";
      if (userChoice === botChoice) result = "🤝 Égalité !";
      else if (wins[userChoice] === botChoice) result = "🎉 Tu as gagné !";
      else result = "😈 Le bot a gagné !";
      const embed = new EmbedBuilder()
        .setColor(result.includes("gagné !") && !result.includes("bot") ? 0x57f287 : result.includes("bot") ? 0xed4245 : 0xfee75c)
        .setTitle("✊ Pierre, Feuille, Ciseaux")
        .addFields(
          { name: "Tu as choisi", value: `${emojis[userChoice]} ${userChoice}`, inline: true },
          { name: "Le bot a choisi", value: `${emojis[botChoice!]} ${botChoice}`, inline: true },
          { name: "Résultat", value: result },
        )
        .setTimestamp()
        .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },

  {
    name: "choose",
    description: "Choisit au hasard parmi plusieurs options",
    aliases: ["choisir", "random"],
    usage: "+choose option1 | option2 | option3",
    category: "Fun",
    async execute(message, args, client) {
      const options = args.join(" ").split("|").map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) { await message.reply("❌ Donne au moins 2 options séparées par `|`. Ex : `+choose pizza | tacos | burger`"); return; }
      const chosen = options[Math.floor(Math.random() * options.length)];
      const embed = new EmbedBuilder()
        .setColor(0x5865f2).setTitle("🎯 Je choisis...")
        .setDescription(`**${chosen}**`)
        .addFields({ name: "Options proposées", value: options.map((o, i) => `${i + 1}. ${o}`).join("\n") })
        .setTimestamp()
        .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
    },
  },
];

// ─────────────────────────────────────────────
// Bot startup
// ─────────────────────────────────────────────

export function startBot(): void {
  const token = process.env["DISCORD_TOKEN"];
  if (!token) { logger.warn("DISCORD_TOKEN non défini — le bot ne démarrera pas."); return; }

  const client = new BotClient();

  // Register commands
  for (const cmd of commands) {
    client.commands.set(cmd.name, cmd);
    if (cmd.aliases) {
      for (const alias of cmd.aliases) client.aliases.set(alias, cmd.name);
    }
    logger.info({ command: cmd.name }, "Commande chargée");
  }

  // Events
  client.once("clientReady", (c) => {
    logger.info({ tag: c.user.tag }, "Bot prêt");
    c.user.setActivity("iHorizon | +help", { type: ActivityType.Watching });
  });

  client.on("messageCreate", async (message) => {
    if (message.author.bot || !message.content.startsWith(client.prefix)) return;
    const args = message.content.slice(client.prefix.length).trim().split(/\s+/);
    const commandName = args.shift()?.toLowerCase();
    if (!commandName) return;
    const command = client.commands.get(commandName) ?? client.commands.get(client.aliases.get(commandName) ?? "");
    if (!command) {
      await message.reply(`❌ Commande inconnue : \`${commandName}\`. Tape \`+help\` pour la liste.`);
      return;
    }
    try {
      await command.execute(message, args, client);
    } catch (err) {
      logger.error({ err, command: commandName }, "Erreur lors de l'exécution");
      await message.reply("❌ Une erreur est survenue lors de l'exécution de la commande.").catch(() => null);
    }
  });

  client.on("guildMemberAdd", async (member) => {
    const channel = member.guild.systemChannel;
    if (!channel) return;
    const embed = new EmbedBuilder()
      .setColor(0x5865f2).setTitle("👋 Bienvenue !")
      .setDescription(`Bienvenue sur **${member.guild.name}**, ${member.user} !\nNous sommes maintenant **${member.guild.memberCount}** membres.`)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setTimestamp();
    await channel.send({ embeds: [embed] });
  });

  client.login(token).catch((err) => logger.error({ err }, "Impossible de se connecter à Discord"));
}
