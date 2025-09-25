// leitor de qr code
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');

const client = new Client({ authStrategy: new LocalAuth() });

// Ler o qrcode, diz q conectou e inicia
client.on('qr', qr => { qrcode.generate(qr, {small: true}); });
client.on('ready', () => { console.log('Tudo certo! WhatsApp conectado.'); });
client.initialize();

// Função para criar o delay entre uma ação e outra
const delay = ms => new Promise(res => setTimeout(res, ms)); 

const respostas = {
    '1': [
        'Nosso serviço oferece consultas médicas 24h, 7 dias por semana, via WhatsApp.',
        'Não há carência, você pode usar imediatamente após adesão.',
        'Link para cadastro: https://site.com'
    ],
    '2': [
        'Plano Individual: R$22,50/mês.',
        'Plano Família: R$39,90/mês para 4 pessoas.',
        'Link para cadastro: https://site.com'
    ],
    '3': [
        'Sorteios anuais de prêmios.',
        'Atendimento médico ilimitado 24h/dia.',
        'Link para cadastro: https://site.com'
    ],
    '4': [
        'Aderir diretamente pelo site ou WhatsApp.',
        'Acesso imediato após adesão.',
        'Link para cadastro: https://site.com'
    ],
    '5': [
        'Dúvidas? Fale aqui ou visite: https://site.com'
    ]
};

async function responder(msg, option) {
    const chat = await msg.getChat();
    if (!respostas[option]) return;
    for (const resposta of respostas[option]) {
        await delay(1000);
        await chat.sendStateTyping();
        await delay(1000);
        await client.sendMessage(msg.from, resposta);
    }
}

client.on('message', async msg => {
    const isGroup = msg.from.endsWith('@g.us');
    const name = (await msg.getContact()).pushname;

    if (isGroup) {
        const mentionedMe = msg.mentionedIds && msg.mentionedIds.includes(client.info.wid._serialized);
        const isCommand = msg.body.startsWith('!');
        const option = msg.body.length === 2 && isCommand ? msg.body[1] : null;

        if (mentionedMe || msg.body.toLowerCase().startsWith('!menu')) {
            await client.sendMessage(msg.from, `Olá ${name}! Use !1, !2, !3, !4 ou !5 para escolher uma opção do menu.`);
        } else if (option && ['1','2','3','4','5'].includes(option)) {
            await responder(msg, option);
        }
    }
});
