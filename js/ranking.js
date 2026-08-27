'use strict';

/* ===========================================================
   ランキング表示(ローカル: NPCデータ + 自分のスコア)
   =========================================================== */

const RankingModule = (() => {
  function render(container) {
    container.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = 'ランキング';
    container.appendChild(heading);

    const lead = document.createElement('p');
    lead.className = 'lead';
    lead.textContent = 'XPを稼いでランキング上位を目指しましょう。(本アプリ内の学習用ランキングです)';
    container.appendChild(lead);

    const entries = [
      ...RANKING_SEED.map((e) => ({ name: e.name, xp: e.xp, isPlayer: false })),
      { name: AppState.playerName, xp: AppState.xp, isPlayer: true },
    ].sort((a, b) => b.xp - a.xp);

    const table = document.createElement('table');
    table.className = 'data-table ranking-table';
    table.innerHTML = '<thead><tr><th>順位</th><th>プレイヤー</th><th>XP</th><th>称号</th></tr></thead>';
    const tbody = document.createElement('tbody');

    entries.forEach((e, i) => {
      const level = getCurrentLevel(e.xp);
      const tr = document.createElement('tr');
      if (e.isPlayer) tr.classList.add('ranking-self');
      tr.innerHTML = `
        <td>${i + 1}位</td>
        <td>${e.isPlayer ? '⭐ ' : ''}${e.name}</td>
        <td>${e.xp} XP</td>
        <td>${level.badge} ${level.title}</td>
      `;
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    container.appendChild(table);

    // 称号一覧
    const titleCard = document.createElement('div');
    titleCard.className = 'card';
    const titleHeading = document.createElement('h3');
    titleHeading.textContent = '称号レベル一覧';
    titleCard.appendChild(titleHeading);

    const list = document.createElement('ul');
    list.className = 'title-list';
    LEVEL_TITLES.forEach((lvl) => {
      const li = document.createElement('li');
      const achieved = AppState.xp >= lvl.min;
      li.className = achieved ? 'achieved' : '';
      li.textContent = `${lvl.badge} ${lvl.title} (${lvl.min} XP以上)${achieved ? ' ✓' : ''}`;
      list.appendChild(li);
    });
    titleCard.appendChild(list);
    container.appendChild(titleCard);
  }

  return { render };
})();
