import Groq from 'groq-sdk';

let groq = null;

if (process.env.GROQ_API_KEY) {
  try {
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });
  } catch (error) {
    console.error('Failed to initialize Groq client:', error);
  }
}

export async function getAIAnswer(question) {
  if (!groq) {
    throw new Error('Groq client not initialized. GROQ_API_KEY is missing.');
  }

  try {
    console.log('Calling Groq API with question:', question.substring(0, 100) + '...');
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that answers questions clearly and concisely. Answer in Turkish if the question is in Turkish, otherwise answer in English.'
        },
        {
          role: 'user',
          content: question
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 1000
    });

    const answer = completion.choices[0]?.message?.content;
    console.log('Groq API response received, length:', answer?.length || 0);
    return answer || 'Üzgünüm, bir cevap oluşturamadım.';
  } catch (error) {
    console.error('Groq API error:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      code: error.code
    });
    throw error;
  }
}

