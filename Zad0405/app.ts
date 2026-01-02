import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { fromPath } from 'pdf2pic';
import { OpenAIService } from './services/OpenAIService';

const openaiService = new OpenAIService();

export async function processPdf(fileName: string) {
	try {
		const filePath = path.resolve(__dirname, fileName);

		if (!fs.existsSync(filePath)) {
			console.log('Directory contents:', fs.readdirSync(__dirname));
			throw new Error(`File not found: ${filePath}`);
		}

		const pdfBuffer = fs.readFileSync(filePath);

		const pdfData = await pdfParse(pdfBuffer);
		console.log('PDF parsed successfully', pdfData);
		return pdfData.text;
	} catch (error) {
		console.error('Error processing PDF:', error);
		throw error;
	}
}
const savePdfText = async (text: string) => {
	fs.writeFileSync('notatnik-rafala.txt', text);
};

const createContextFromTextFiles = async () => {
	const notes = fs.readFileSync(
		path.resolve(__dirname, 'notatnik-rafala.txt'),
		'utf8'
	);
	const missingFragments = fs.readFileSync(
		path.resolve(__dirname, 'notatki_fragmenty.txt'),
		'utf8'
	);

	const context = `Notatki Rafala: ${notes}.Brakujące fragmenty strony: ${missingFragments}`;
	return context;
};

const getAnswer = async (question: string, previousMessages: any[] = []) => {
	const context = await createContextFromTextFiles();
	const systemPrompt = `
	Jesteś ekspertem w zakresie analizy tekstów i wydobywania informacji.Otrzymasz notatki Rafała wraz z brakującymi fragmentami strony. Twoim zadaniem jest odpowiedzieć na zadane pytanie dotyczące informacji znalezionych w notatkach. ${context}.Możesz też użyć informacji z poprzednich wiadomości.
	`;
	const answer = await openaiService.completion({
		messages: [
			{
				role: 'system',
				content: systemPrompt,
			},
			{
				role: 'user',
				content: question,
			},
			...previousMessages,
		],
		model: 'gpt-4.1-mini',
	});
	return answer.choices[0].message.content;
};

const answer = await getAnswer(
	'Którego dnia Rafał ma spotkanie z Andrzejem? (format: YYYY-MM-DD)(HINT: To na pewno nie 2024-11-11.Rafał odwołuje się względnie do tej daty i nie wymienia jej dosłownie w tekście.)'
);
console.log(answer);

// 01: 2019
// 02: Na pomysł, aby Rafał przeniósł się w czasie, wpadł Adam.
// 03: Jama skalna
// 04: 2024-11-11
// 05: Łupawy
