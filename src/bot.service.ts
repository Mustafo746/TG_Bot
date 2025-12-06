import { Injectable } from '@nestjs/common';
import { Telegraf, Markup } from 'telegraf';

@Injectable()
export class BotService {
  private bot = new Telegraf("8100942048:AAGJY3DPoherHRiWzGa1TQqJYFFTkK9aWcM");

  private userState: any = {};

  constructor() {
    this.bot.start((ctx) => {
      ctx.reply("Boshladik! Sizga 10 ta variantli matematika savollari beriladi.");
      this.startQuiz(ctx);
    });

    this.bot.on('callback_query', (ctx) => this.handleAnswer(ctx));

    this.bot.launch();
  }

  startQuiz(ctx) {
    const userId = ctx.from.id;

    const questions = this.generateQuestions(10);

    this.userState[userId] = {
      questions,
      index: 0,
      correct: 0,
    };

    this.sendQuestion(ctx, userId);
  }

  sendQuestion(ctx, userId) {
    const state = this.userState[userId];
    const q = state.questions[state.index];

    ctx.reply(
      `Savol ${state.index + 1} / 10\n\n${q.text}`,
      Markup.inlineKeyboard([
        [Markup.button.callback(q.options[0].toString(), q.options[0].toString())],
        [Markup.button.callback(q.options[1].toString(), q.options[1].toString())],
        [Markup.button.callback(q.options[2].toString(), q.options[2].toString())],
        [Markup.button.callback(q.options[3].toString(), q.options[3].toString())],
      ])
    );
  }

  handleAnswer(ctx) {
    const userId = ctx.from.id;
    const state = this.userState[userId];
    if (!state) return;

    const userAnswer = Number(ctx.callbackQuery.data);
    const correctAnswer = state.questions[state.index].answer;

    if (userAnswer === correctAnswer) {
      state.correct++;
    }

    state.index++;

    if (state.index >= 10) {
      ctx.reply(`Tugatildi!\nTo‘g‘ri javoblar: ${state.correct} / 10`);
      delete this.userState[userId];
      return ctx.answerCbQuery();
    }

    ctx.answerCbQuery();
    this.sendQuestion(ctx, userId);
  }

  generateQuestions(n: number) {
    const list: any[] = [];

    for (let i = 0; i < n; i++) {
      const a = Math.floor(Math.random() * 20) + 1;
      const b = Math.floor(Math.random() * 20) + 1;

      const answer = a + b;

      // noto'g'ri variantlar
      let wrong1 = answer + (Math.floor(Math.random() * 5) + 1);
      let wrong2 = answer - (Math.floor(Math.random() * 5) + 1);
      let wrong3 = answer + (Math.floor(Math.random() * 10) - 5);

      // manfiy bo‘lmasin
      wrong2 = Math.abs(wrong2);
      wrong3 = Math.abs(wrong3);

      const options = [answer, wrong1, wrong2, wrong3];

      // takror variantlar bo‘lmasin
      const unique = [...new Set(options)];

      // 4 ta variant bo‘lishi shart
      while (unique.length < 4) unique.push(answer + Math.floor(Math.random() * 10));

      // aralashtirish
      unique.sort(() => Math.random() - 0.5);

      list.push({
        text: `${a} + ${b} = ?`,
        answer,
        options: unique.slice(0, 4),
      });
    }

    return list;
  }
}
