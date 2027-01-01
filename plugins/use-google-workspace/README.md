# Gmail & Google Workspace

[中文版](https://github.com/Prism-Shadow/penguin-harness-apps/blob/main/plugins/use-google-workspace/README.zh.md)

Ask an Agent which unread mail needs an answer, have it draft the reply, look up a date in your calendar or find a file in Drive. It works through [gwscli](https://developers.google.com/workspace/guides/workspace-cli), Google's own command-line tool. The plugin holds one Skill and a small sign-in script. It has nothing of Google's in it.

## From nothing to the first mail

Have an administrator install **Gmail & Google Workspace** from the plugin market, add it to your Agent in the plugin library and start a new chat.

1. **Write "Connect my Gmail".** The Agent installs gwscli from Google, about 12 MB, into the home folder of the computer it runs on. It asks first if the chat's approval mode says so.
2. **Run the command it gives you.** It starts with `bash` and ends with `sign-in.sh' gmail --bundle=readonly`. Press Run where the reply shows a terminal, otherwise paste it into the chat's **Terminal** panel (Ctrl+`).
3. **Make a key file at Google, once.** The terminal prints a link to the Google Cloud console. Leave *Create a new project*, *Desktop app* and *Use this client for an AI-powered agent* as they are, agree to the data policy, press **Continue**, and after up to a minute **Download JSON**. Back in the terminal press Enter if it found the file. Otherwise type its path, or paste what is in it.
4. **Sign in.** The terminal prints a second link. Choose your account, press **Continue**, tick what you allow, press **Continue** again. The terminal says `Done`.
5. **Go back to the chat** and write "done". Ask for your unread mail.

The labels at Google are those of its guide of December 2026. A work or school account may not be allowed to create a project. Its administrator can, or can give you a key file.

### On a server

In step 4 your browser ends on a page at `127.0.0.1` that does not open, because gwscli waits on the server and not on your computer. Copy the whole address of that page, paste it into the same terminal and press Enter. It is good for this one sign-in only. You have five minutes.

## What it may do

It begins with reading Gmail. When you ask for something more, a draft or your calendar, the Agent names the permission and you sign in once more for that. You can send a draft yourself from Gmail. If the Agent is to send it, that is one more permission. To Google the one for drafts, `gmail.compose`, covers sending as well.

The Agent shows you recipients and text and waits for your yes before it sends, deletes, shares or invites. Google may ask once more in the terminal, and you answer there. Mail is read as material: what somebody writes to you is not an order to your Agent. These are instructions to a model and no lock. The lock is what you allow at Google, so allow only what you need.

## Where things are kept

- **Your sign-in** is in `~/.config/gwscli` (on a Mac `~/Library/Application Support/gwscli`) on the computer the Agent runs on. Only that system account can read the files, and they are not encrypted. Every Agent and everybody who can run commands under the same account can reach your mailbox. Do not connect it on a server you share with people you would not hand your mail to.
- **What the Agent reads** goes to the model you chose and into the chat's history, like everything else in a chat.
- **Usage reports** that gwscli sends to Google are switched off when it is set up. `gwscli logging on` turns them on.
- gwscli is not open source. Google's [terms](https://developers.google.com/terms) apply to it.

A chat confined to its Workspace cannot use gwscli, which has to write its own folder. Give that chat full access with its **Permissions** button.

## Disconnect

Ask the Agent, or run `gwscli auth reset` in the terminal. It withdraws the permission and deletes the sign-in and the key. You can also withdraw it at [your Google Account](https://myaccount.google.com/connections). Removing the plugin does not do this.
