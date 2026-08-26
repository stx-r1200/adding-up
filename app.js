'use strict';

const CATEGORY_LABEL = {
  term: '用語',
  rate: 'レート計算'
};

const screens = {
  start: document.getElementById('screen-start'),
  quiz: document.getElementById('screen-quiz'),
  result: document.getElementById('screen-result')
};

const countOptions = document.getElementById('count-options');
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnRetry = document.getElementById('btn-retry');

const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const categoryTag = document.getElementById('category-tag');
const scoreText = document.getElementById('score-text');
const questionText = document.getElementById('question-text');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const feedbackResult = document.getElementById('feedback-result');
const feedbackExplanation = document.getElementById('feedback-explanation');

const resultScore = document.getElementById('result-score');
const resultRank = document.getElementById('result-rank');

let selectedCount = 10;
let questions = [];
let currentIndex = 0;
let correctCount = 0;
let answered = false;

function shuffle(array) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestionSet(count) {
  const pool = shuffle(QUIZ_DATA);
  const picked = count > 0 ? pool.slice(0, count) : pool;
  return picked.map((q) => {
    const correctChoiceText = q.choices[q.answerIndex];
    const shuffledChoices = shuffle(q.choices);
    return {
      category: q.category,
      question: q.question,
      explanation: q.explanation,
      choices: shuffledChoices,
      answerIndex: shuffledChoices.indexOf(correctChoiceText)
    };
  });
}

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.add('hidden'));
  screens[name].classList.remove('hidden');
}

countOptions.addEventListener('click', (event) => {
  const btn = event.target.closest('.option-btn');
  if (!btn) return;
  selectedCount = Number(btn.dataset.count);
  countOptions.querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
  btn.classList.add('selected');
});

btnStart.addEventListener('click', () => {
  questions = buildQuestionSet(selectedCount);
  currentIndex = 0;
  correctCount = 0;
  showScreen('quiz');
  renderQuestion();
});

btnNext.addEventListener('click', () => {
  currentIndex += 1;
  if (currentIndex >= questions.length) {
    renderResult();
  } else {
    renderQuestion();
  }
});

btnRetry.addEventListener('click', () => {
  showScreen('start');
});

function renderQuestion() {
  answered = false;
  feedbackEl.classList.add('hidden');

  const q = questions[currentIndex];
  const total = questions.length;

  progressFill.style.width = `${(currentIndex / total) * 100}%`;
  progressText.textContent = `${currentIndex + 1} / ${total}`;
  categoryTag.textContent = CATEGORY_LABEL[q.category] || q.category;
  scoreText.textContent = `正解 ${correctCount}`;
  questionText.textContent = q.question;

  choicesEl.innerHTML = '';
  q.choices.forEach((choiceLabel, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.textContent = choiceLabel;
    btn.addEventListener('click', () => selectAnswer(index, btn));
    choicesEl.appendChild(btn);
  });
}

function selectAnswer(index, btnEl) {
  if (answered) return;
  answered = true;

  const q = questions[currentIndex];
  const isCorrect = index === q.answerIndex;
  if (isCorrect) correctCount += 1;

  const buttons = Array.from(choicesEl.children);
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answerIndex) {
      btn.classList.add('correct');
    } else if (i === index) {
      btn.classList.add('wrong');
    }
  });

  feedbackResult.textContent = isCorrect ? '正解!' : '不正解...';
  feedbackResult.className = `feedback-result ${isCorrect ? 'correct' : 'wrong'}`;
  feedbackExplanation.textContent = q.explanation;
  feedbackEl.classList.remove('hidden');
  scoreText.textContent = `正解 ${correctCount}`;

  const total = questions.length;
  progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;

  btnNext.textContent = currentIndex + 1 >= total ? '結果を見る' : '次へ';

  btnEl.blur();
}

function renderResult() {
  const total = questions.length;
  const percentage = Math.round((correctCount / total) * 100);

  resultScore.textContent = `${correctCount} / ${total} 問正解 (${percentage}%)`;

  let rank;
  if (percentage >= 90) {
    rank = '🏆 FXマスター! 完璧な理解度です。';
  } else if (percentage >= 70) {
    rank = '🥈 上級者レベル! あと少しで完璧です。';
  } else if (percentage >= 50) {
    rank = '🥉 中級者レベル! 基礎は身についています。';
  } else {
    rank = '🌱 初心者レベル! 復習してもう一度挑戦しよう。';
  }
  resultRank.textContent = rank;

  showScreen('result');
}
