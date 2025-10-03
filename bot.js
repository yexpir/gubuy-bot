require("dotenv").config();
const { chromium} = require("playwright");
const Twilio = require("twilio");
const { OpenAI } = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const client = new Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function sendWhatsapp(message){
    await client.messages.create({
        body: message,
        from: process.env.FROM_WHATSAPP,
        to: process.env.TO_WHATSAPP
    })
}

async function getGPTResponse(prompt){
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [prompt],
        max_completion_tokens: 1
    })
    return response.choices[0].message.content.trim();
}

async function checkPage(){
    const browser = await chromium.launch({headless: true});
    const page = await browser.newPage();

    await page.goto("https://www.gub.uy/tramites/inscripcion-partidas-extranjeras")

    await page.click(".Button.Button--primary.u-mt2.u-hide.u-md-show");

    //Datos del titular de la partida extranjera
    await page.selectOption('#118053', 'AR');
    await page.fill('#118054', 'Salvador');
    await page.fill('#118055', 'Novo Fillol');
    await page.selectOption('#118056', 'PN');

    //Datos de quien realiza el trámite
    await page.selectOption('#118068', 'CI');
    await page.fill('#118070', '67398038');
    await page.fill('#118071', 'Novo Fillol');
    await page.fill('#118072', 'Salvador');
    await page.fill('#118073', 'salvadornovofillol@gmail.com');
    await page.fill('#118074', '099019020');
    await page.check('#118078_acepto');

    // const preguntaDeSeguridad
    const prompt = "";
    const gptResponse = await getGPTResponse(prompt);
    await page.fill('#118080', gptResponse);

    await page.click("#btn_siguiente_ciudadano");

    await page.check('#214_118050');

    const element = await page.locator('sin_fechas_disponibles')
    const isVisible = element.isVisible();

    if(isVisible){
        //await sendWhatsapp('No hay cupos disponibles');
        console.log('No hay cupos disponibles');
    }
    else{
        //await sendWhatsapp('HAY CUPOS!!!');
        console.log('HAY CUPOS!!!');
    }
}