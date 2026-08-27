'use strict';

/* ===========================================================
   クイズ機能
   =========================================================== */

const QuizModule = (() => {
  let session = null; // 現在受験中のステージセッション

  function isUnlocked(stage) {
    if (!stage.unlockRequires) return true;
    const req = AppState.stageResults[stage.unlockRequires];
    return !!(req && req.cleared);
  }

  function renderStageList(container) {
    container.innerHTML = '';
    const heading = document.createElement('h2');
    heading.textContent = '段階別クイズ';
    container.appendChild(heading);

    const lead = document.createElement('p');
    lead.className = 'lead';
    lead.textContent = '基礎用語から実践的なテクニカル分析まで、ステージをクリアしながら学びましょう。前のステージをクリアすると次が解放されます。';
    container.appendChild(lead);

    const grid = document.createElement('div');
    grid.className = 'stage-grid';

    QUIZ_STAGES.forEach((stage) => {
      const unlocked = isUnlocked(stage);
      const result = AppState.stageResults[stage.id];
      const card = document.createElement('div');
      card.className = 'card stage-card' + (unlocked ? '' : ' locked');

      const title = document.createElement('h3');
      title.textContent = stage.title;
      card.appendChild(title);

      const desc = document.createElement('p');
      desc.className = 'muted';
      desc.textContent = stage.description;
      card.appendChild(desc);

      const status = document.createElement('p');
      if (!unlocked) {
        status.className = 'badge badge-locked';
        status.textContent = '🔒 前のステージをクリアすると解放';
      } else if (result && result.cleared) {
        status.className = 'badge badge-cleared';
        status.textContent = `✅ クリア済み (最高 ${result.bestScore}/${result.total}問正解)`;
      } else {
        status.className = 'badge badge-ready';
        status.textContent = '挑戦可能';
      }
      card.appendChild(status);

      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = unlocked ? (result && result.cleared ? 'もう一度挑戦' : 'クイズを始める') : 'ロック中';
      btn.disabled = !unlocked;
      btn.addEventListener('click', () => startStage(stage, container));
      card.appendChild(btn);

      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  function startStage(stage, container) {
    session = {
      stage,
      index: 0,
      correctCount: 0,
      streak: 0,
      xpEarned: 0,
      answered: false,
    };
    renderQuestion(container);
  }

  function renderQuestion(container) {
    const { stage, index } = session;
    const total = stage.questions.length;
    const q = stage.questions[index];

    container.innerHTML = '';

    const progress = document.createElement('div');
    progress.className = 'quiz-progress';
    progress.textContent = `${stage.title} - 問題 ${index + 1} / ${total}`;
    container.appendChild(progress);

    const streakBadge = document.createElement('div');
    streakBadge.className = 'streak-badge';
    streakBadge.textContent = session.streak > 0 ? `🔥 連続正解 ${session.streak}` : '';
    container.appendChild(streakBadge);

    const card = document.createElement('div');
    card.className = 'card quiz-card';

    const qText = document.createElement('h3');
    qText.textContent = q.q;
    card.appendChild(qText);

    const choicesWrap = document.createElement('div');
    choicesWrap.className = 'choices';

    const feedback = document.createElement('div');
    feedback.className = 'feedback';

    q.choices.forEach((choiceText, i) => {
      const choiceBtn = document.createElement('button');
      choiceBtn.className = 'choice-btn';
      choiceBtn.textContent = choiceText;
      choiceBtn.addEventListener('click', () => {
        if (session.answered) return;
        session.answered = true;
        const correct = i === q.answer;
        Array.from(choicesWrap.children).forEach((btn, bi) => {
          btn.disabled = true;
          if (bi === q.answer) btn.classList.add('correct');
          else if (bi === i) btn.classList.add('incorrect');
        });

        let gained = 0;
        if (correct) {
          session.correctCount += 1;
          session.streak += 1;
          gained += XP_RULES.correctAnswer;
          if (session.streak > 0 && session.streak % XP_RULES.streakBonusEvery === 0) {
            gained += XP_RULES.streakBonusXp;
          }
          updateBestStreak(session.streak);
        } else {
          session.streak = 0;
        }
        session.xpEarned += gained;
        const xpResult = addXp(gained);

        feedback.className = 'feedback ' + (correct ? 'feedback-correct' : 'feedback-incorrect');
        let feedbackHtml = `<strong>${correct ? '正解！' : '不正解...'}</strong> ${q.explain}`;
        if (gained > 0) feedbackHtml += `<div class="xp-gain">+${gained} XP</div>`;
        feedback.innerHTML = feedbackHtml;

        if (xpResult.leveledUp) {
          showToast(`🎉 レベルアップ！「${xpResult.after.badge} ${xpResult.after.title}」になりました！`);
        }

        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn';
        nextBtn.textContent = index + 1 < total ? '次の問題へ' : '結果を見る';
        nextBtn.addEventListener('click', () => {
          session.index += 1;
          session.answered = false;
          if (session.index < total) {
            renderQuestion(container);
          } else {
            finishStage(container);
          }
        });
        card.appendChild(nextBtn);
      });
      choicesWrap.appendChild(choiceBtn);
    });

    card.appendChild(choicesWrap);
    card.appendChild(feedback);
    container.appendChild(card);
  }

  function finishStage(container) {
    const { stage, correctCount, xpEarned } = session;
    const total = stage.questions.length;
    const rate = correctCount / total;
    const cleared = rate >= XP_RULES.stageClearPassRate;
    let bonusXp = 0;

    if (cleared) {
      bonusXp += XP_RULES.stageClearXp;
      if (correctCount === total) bonusXp += XP_RULES.perfectStageBonus;
    }

    const prev = AppState.stageResults[stage.id];
    const bestScore = prev ? Math.max(prev.bestScore, correctCount) : correctCount;
    AppState.stageResults[stage.id] = {
      cleared: cleared || (prev && prev.cleared) || false,
      bestScore,
      total,
    };
    persist();

    let xpResult = null;
    if (bonusXp > 0) {
      xpResult = addXp(bonusXp);
    }

    container.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'card result-card';

    const title = document.createElement('h2');
    title.textContent = cleared ? '🎉 ステージクリア！' : 'ステージ終了';
    card.appendChild(title);

    const scoreLine = document.createElement('p');
    scoreLine.textContent = `正解数: ${correctCount} / ${total} (獲得XP: ${xpEarned + bonusXp})`;
    card.appendChild(scoreLine);

    if (!cleared) {
      const retry = document.createElement('p');
      retry.className = 'muted';
      retry.textContent = `次のステージ解放には正解率 ${Math.round(XP_RULES.stageClearPassRate * 100)}% 以上が必要です。もう一度挑戦してみましょう。`;
      card.appendChild(retry);
    }

    if (xpResult && xpResult.leveledUp) {
      const lvUp = document.createElement('p');
      lvUp.className = 'xp-gain';
      lvUp.textContent = `🎉 レベルアップ！「${xpResult.after.badge} ${xpResult.after.title}」になりました！`;
      card.appendChild(lvUp);
    }

    const backBtn = document.createElement('button');
    backBtn.className = 'btn';
    backBtn.textContent = 'ステージ一覧へ戻る';
    backBtn.addEventListener('click', () => renderStageList(container));
    card.appendChild(backBtn);

    container.appendChild(card);
    session = null;
  }

  return { renderStageList };
})();
