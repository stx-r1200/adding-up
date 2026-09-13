'use strict';

const RECIPES = [
  {
    id: 1,
    title: '豚こまキャベツのレンジ蒸し',
    category: '主菜',
    time: 10,
    tags: ['電子レンジ', '節約', '野菜たっぷり'],
    ingredients: [
      '豚こま切れ肉: 100g',
      'キャベツ: 2枚',
      '酒: 大さじ1',
      '塩こしょう: 少々',
      'ポン酢: 適量',
    ],
    steps: [
      'キャベツはひと口大にちぎり、耐熱皿に敷く。',
      '豚こま肉を広げてのせ、酒と塩こしょうをふる。',
      'ふんわりラップをして電子レンジ(600W)で4〜5分加熱する。',
      '肉に火が通っていることを確認し、ポン酢をかけて完成。',
    ],
    point: '半端に残りがちなキャベツ・豚こま肉を1回で使い切れる組み合わせ。フライパンも使わず洗い物が少ない。',
  },
  {
    id: 2,
    title: 'ツナ缶と卵のふわふわ炒め',
    category: '主菜',
    time: 8,
    tags: ['フライパン1つ', '時短10分', '節約'],
    ingredients: [
      'ツナ缶: 1缶',
      '卵: 2個',
      '長ねぎ: 5cm',
      '醤油: 小さじ1',
      'サラダ油: 少々',
    ],
    steps: [
      '卵を溶き、油を切ったツナと小口切りにしたねぎを混ぜる。',
      'フライパンに油を熱し、卵液を流し入れる。',
      '大きくかき混ぜながら半熟になるまで炒める。',
      '醤油を回しかけて軽く炒め合わせたら皿に盛る。',
    ],
    point: 'ツナ缶は常温保存でき、使い切りサイズなので買い置きしておくと便利。ご飯にもパンにも合う。',
  },
  {
    id: 3,
    title: 'もやしとひき肉のピリ辛炒め',
    category: '主菜',
    time: 10,
    tags: ['フライパン1つ', '節約', 'ボリューム満点'],
    ingredients: [
      'もやし: 1/2袋',
      '豚ひき肉: 80g',
      'にんにく(チューブ): 2cm',
      '豆板醤: 小さじ1/2',
      '醤油: 小さじ1',
      'ごま油: 小さじ1',
    ],
    steps: [
      'フライパンにごま油とにんにくを入れて熱する。',
      'ひき肉を加えて色が変わるまで炒める。',
      '豆板醤を加えて香りを出し、もやしを加えて強火でさっと炒める。',
      '醤油で味を調えて完成。',
    ],
    point: 'もやしは1袋使い切らなくてもOKな量にしてあるので、残りは翌日の味噌汁の具にできる。',
  },
  {
    id: 4,
    title: 'レンジ蒸し鶏（塩麹風味）',
    category: '主菜',
    time: 15,
    tags: ['電子レンジ', '作り置きOK', 'ヘルシー'],
    ingredients: [
      '鶏むね肉: 1枚(250g前後)',
      '塩麹(または塩): 小さじ2',
      '酒: 大さじ1',
    ],
    steps: [
      '鶏むね肉全体に塩麹をもみ込み、耐熱皿にのせて酒をふる。',
      'ふんわりラップをして電子レンジ(600W)で4分加熱する。',
      '裏返してさらに2〜3分加熱し、そのまま5分ほど余熱で置く。',
      '食べやすく切り分ける。冷蔵で2〜3日保存可能。',
    ],
    point: '1枚をまとめて作っておけば、翌日以降はサラダや炒め物に切り分けて使い回せる作り置きおかず。',
  },
  {
    id: 5,
    title: '納豆キムチ丼',
    category: 'ご飯・麺',
    time: 5,
    tags: ['包丁不要', '時短10分', '節約'],
    ingredients: [
      'ご飯: 1杯分',
      '納豆: 1パック',
      'キムチ: 30g',
      '卵黄: 1個分',
      '刻みのり: 適量',
    ],
    steps: [
      '納豆はタレを入れてよく混ぜる。',
      'ご飯の上にキムチ、納豆をのせる。',
      '中央に卵黄をのせ、刻みのりを散らして完成。',
    ],
    point: '包丁もまな板も使わず5分で完成。買い置きの納豆・キムチだけで栄養バランスも取りやすい。',
  },
  {
    id: 6,
    title: 'ツナマヨおにぎらず',
    category: 'ご飯・麺',
    time: 10,
    tags: ['包丁不要', '節約'],
    ingredients: [
      'ご飯: 1膳分',
      'ツナ缶: 1/2缶',
      'マヨネーズ: 小さじ2',
      '海苔: 1枚',
      '醤油: 少々',
    ],
    steps: [
      'ツナは油を軽く切り、マヨネーズと醤油を混ぜる。',
      'ラップの上に海苔を置き、ご飯の半量を広げる。',
      '中央にツナマヨをのせ、残りのご飯をのせて海苔で包む。',
      'ラップごと軽く握り、半分に切って完成。',
    ],
    point: '残った半分のツナ缶はラップして冷蔵し、翌日のサラダやパスタに使い切れる。',
  },
  {
    id: 7,
    title: '卵とわかめの中華スープ',
    category: '汁物',
    time: 5,
    tags: ['時短10分', '節約'],
    ingredients: [
      '卵: 1個',
      '乾燥わかめ: ひとつまみ',
      '鶏がらスープの素: 小さじ1',
      '水: 200ml',
      'ごま油: 少々',
    ],
    steps: [
      '鍋に水と鶏がらスープの素を入れて沸かす。',
      '乾燥わかめを加えてひと煮立ちさせる。',
      '溶き卵を細く流し入れ、ふんわり固まったら火を止める。',
      'ごま油を垂らして完成。',
    ],
    point: '常備しやすい乾物と卵だけで作れるので、野菜が切れているときの一品に。',
  },
  {
    id: 8,
    title: 'もやしの中華風お浸し',
    category: '副菜',
    time: 5,
    tags: ['電子レンジ', '節約', '野菜たっぷり'],
    ingredients: [
      'もやし: 1/2袋',
      'ごま油: 小さじ1',
      '鶏がらスープの素: 小さじ1/2',
      '白ごま: 少々',
    ],
    steps: [
      'もやしを耐熱容器に入れ、ふんわりラップをして電子レンジで2分加熱する。',
      '水気をしっかり切る。',
      'ごま油、鶏がらスープの素を混ぜて和える。',
      '白ごまをふって完成。',
    ],
    point: 'メイン料理でもやしを半分しか使わなかったときの副菜。冷蔵庫で1〜2日保存できる。',
  },
  {
    id: 9,
    title: 'きゅうりの塩昆布あえ',
    category: '副菜',
    time: 5,
    tags: ['包丁不要', '節約'],
    ingredients: [
      'きゅうり: 1本',
      '塩昆布: ひとつまみ',
      'ごま油: 小さじ1/2',
    ],
    steps: [
      'きゅうりはポリ袋に入れ、めん棒などで軽く叩いて割る。',
      '塩昆布とごま油を加えて袋の上からよく揉む。',
      '5分ほど置いて味がなじんだら完成。',
    ],
    point: '包丁を使わずポリ袋だけで作れるので洗い物いらず。塩昆布は常温保存できて便利。',
  },
  {
    id: 10,
    title: '豆腐と卵のとろとろスープ',
    category: '汁物',
    time: 8,
    tags: ['時短10分', 'ヘルシー'],
    ingredients: [
      '絹豆腐: 1/3丁',
      '卵: 1個',
      '水: 200ml',
      '鶏がらスープの素: 小さじ1',
      '片栗粉: 小さじ1(同量の水で溶く)',
    ],
    steps: [
      '鍋に水と鶏がらスープの素を入れて沸かし、豆腐をスプーンですくって加える。',
      '水溶き片栗粉を加えてとろみをつける。',
      '溶き卵を回し入れ、ふんわり固まったら完成。',
    ],
    point: '豆腐は1丁の1/3だけ使う分量。残りはラップに包んで冷蔵し、翌日の味噌汁に使い切れる。',
  },
  {
    id: 11,
    title: 'ツナと大根のさっぱりサラダ',
    category: '副菜',
    time: 8,
    tags: ['節約', '野菜たっぷり'],
    ingredients: [
      '大根: 3cm',
      'ツナ缶: 1/2缶',
      'ポン酢: 大さじ1',
      '刻みねぎ: 適量',
    ],
    steps: [
      '大根は千切りにする。',
      'ツナは油を軽く切って大根と混ぜる。',
      'ポン酢で和え、刻みねぎをのせて完成。',
    ],
    point: '大根は少量しか使わないので、残りは汁物や煮物に回して使い切りやすい。',
  },
  {
    id: 12,
    title: 'レンジ焼きそば',
    category: 'ご飯・麺',
    time: 8,
    tags: ['電子レンジ', '時短10分'],
    ingredients: [
      '中華蒸し麺: 1袋',
      'もやし: 1/2袋',
      '豚こま切れ肉: 50g',
      '焼きそばソース: 1袋分',
    ],
    steps: [
      '耐熱容器に麺、もやし、豚肉の順に重ねる。',
      'ふんわりラップをして電子レンジ(600W)で5分加熱する。',
      '焼きそばソースを加えてよく混ぜたら完成。',
    ],
    point: 'フライパンを使わないので洗い物が最小限。市販の蒸し麺1袋を無駄なく使い切れる。',
  },
  {
    id: 13,
    title: '鶏むね肉と長ねぎの塩レモン炒め',
    category: '主菜',
    time: 12,
    tags: ['フライパン1つ', 'ヘルシー'],
    ingredients: [
      '鶏むね肉: 150g',
      '長ねぎ: 1/2本',
      '塩: 小さじ1/3',
      'レモン汁: 小さじ2',
      'オリーブ油: 小さじ1',
    ],
    steps: [
      '鶏むね肉はそぎ切り、長ねぎは斜め切りにする。',
      'フライパンに油を熱し、鶏肉を炒める。',
      '色が変わったら長ねぎを加えてさらに炒める。',
      '塩とレモン汁で味付けして完成。',
    ],
    point: '鶏むね肉は高たんぱく低脂質で作り置きにも向く食材。半分残ったねぎは薬味として活用できる。',
  },
  {
    id: 14,
    title: 'キャベツと卵のお好み焼き風',
    category: '主菜',
    time: 12,
    tags: ['フライパン1つ', '野菜たっぷり', '節約'],
    ingredients: [
      'キャベツ: 2枚',
      '卵: 1個',
      '小麦粉: 大さじ3',
      '水: 大さじ2',
      'ソース・マヨネーズ: 適量',
    ],
    steps: [
      'キャベツは細切りにする。',
      'ボウルに小麦粉と水を混ぜ、卵とキャベツを加えて混ぜ合わせる。',
      'フライパンに油を熱し、生地を流し入れて両面を焼く。',
      'ソースとマヨネーズをかけて完成。',
    ],
    point: 'キャベツを2枚だけ消費できるので、丸ごと1個買っても余らせずに使い切れる。',
  },
  {
    id: 15,
    title: '豚こまとえのきのレンジ蒸し',
    category: '主菜',
    time: 10,
    tags: ['電子レンジ', '節約'],
    ingredients: [
      '豚こま切れ肉: 100g',
      'えのき: 1/2袋',
      'ポン酢: 大さじ1',
      'バター: 5g',
    ],
    steps: [
      'えのきは石づきを落としてほぐし、耐熱皿に敷く。',
      '豚こま肉をのせ、ふんわりラップをして電子レンジで4分加熱する。',
      'バターとポン酢をかけて余熱で溶かしながら混ぜて完成。',
    ],
    point: 'きのこは冷凍もできるので、余った分は使う分だけ小分け冷凍しておくと次回さらに時短になる。',
  },
  {
    id: 16,
    title: 'トマト缶で簡単きのこスープパスタ',
    category: 'ご飯・麺',
    time: 15,
    tags: ['節約', '野菜たっぷり'],
    ingredients: [
      'パスタ: 80g',
      'カットトマト缶: 1/2缶',
      'しめじ: 1/3袋',
      'にんにく(チューブ): 2cm',
      'コンソメ: 小さじ1',
    ],
    steps: [
      'パスタを表示時間通りに茹でる。',
      '鍋ににんにくとしめじを軽く炒め、トマト缶とコンソメ、水100mlを加えて煮る。',
      '茹で上がったパスタを加えて絡めたら完成。',
    ],
    point: 'トマト缶は半分だけ使用。残りは冷凍保存袋に入れて冷凍しておけば次回のスープにすぐ使える。',
  },
  {
    id: 17,
    title: '冷奴のねぎ塩だれがけ',
    category: '副菜',
    time: 5,
    tags: ['包丁不要', '時短10分'],
    ingredients: [
      '絹豆腐: 1/2丁',
      '刻みねぎ: 大さじ2',
      'ごま油: 小さじ1',
      '塩: 少々',
      '鶏がらスープの素: 少々',
    ],
    steps: [
      '豆腐を器に盛る。',
      'ねぎ、ごま油、塩、鶏がらスープの素を混ぜてたれを作る。',
      '豆腐の上にたれをかけて完成。',
    ],
    point: '火を使わず5分で完成。残り半分の豆腐は翌日のスープや炒め物に使い切れる。',
  },
  {
    id: 18,
    title: '鮭フレークの卵チャーハン',
    category: 'ご飯・麺',
    time: 10,
    tags: ['フライパン1つ', '時短10分', '節約'],
    ingredients: [
      '温かいご飯: 1杯分',
      '鮭フレーク: 大さじ2',
      '卵: 1個',
      '刻みねぎ: 適量',
      '醤油: 小さじ1',
    ],
    steps: [
      'フライパンに油を熱し、溶き卵を流し入れて半熟状態でご飯を加える。',
      'パラパラになるまで炒め合わせる。',
      '鮭フレークとねぎを加えてさっと炒める。',
      '醤油を鍋肌から回し入れて完成。',
    ],
    point: '鮭フレークは瓶で常温保存できるストック食材。少量ずつ使えるので一人暮らしと相性がよい。',
  },
];

const CATEGORIES = [...new Set(RECIPES.map((r) => r.category))];
const ALL_TAGS = [...new Set(RECIPES.flatMap((r) => r.tags))];

const state = {
  keyword: '',
  category: '',
  time: '',
  activeTags: new Set(),
};

const els = {
  keyword: document.getElementById('keyword'),
  category: document.getElementById('category'),
  time: document.getElementById('time'),
  tagRow: document.getElementById('tag-row'),
  grid: document.getElementById('recipe-grid'),
  resultCount: document.getElementById('result-count'),
  noResult: document.getElementById('no-result'),
  resetBtn: document.getElementById('reset-btn'),
  modalOverlay: document.getElementById('modal-overlay'),
  modalBody: document.getElementById('modal-body'),
  modalClose: document.getElementById('modal-close'),
};

function initFilters() {
  for (const cat of CATEGORIES) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    els.category.appendChild(opt);
  }

  for (const tag of ALL_TAGS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'tag-chip';
    chip.textContent = tag;
    chip.addEventListener('click', () => {
      if (state.activeTags.has(tag)) {
        state.activeTags.delete(tag);
        chip.classList.remove('active');
      } else {
        state.activeTags.add(tag);
        chip.classList.add('active');
      }
      render();
    });
    els.tagRow.appendChild(chip);
  }
}

function matchesFilters(recipe) {
  const kw = state.keyword.trim().toLowerCase();
  if (kw) {
    const haystack = [recipe.title, ...recipe.ingredients, ...recipe.tags]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(kw)) return false;
  }
  if (state.category && recipe.category !== state.category) return false;
  if (state.time && recipe.time > Number(state.time)) return false;
  for (const tag of state.activeTags) {
    if (!recipe.tags.includes(tag)) return false;
  }
  return true;
}

function render() {
  const filtered = RECIPES.filter(matchesFilters);
  els.grid.innerHTML = '';

  for (const recipe of filtered) {
    const card = document.createElement('article');
    card.className = 'recipe-card';
    card.innerHTML = `
      <h3>${recipe.title}</h3>
      <div class="recipe-meta">
        <span>${recipe.category}</span>
        <span>調理時間 ${recipe.time}分</span>
      </div>
      <div class="recipe-tags">
        ${recipe.tags.map((t) => `<span>${t}</span>`).join('')}
      </div>
    `;
    card.addEventListener('click', () => openModal(recipe));
    els.grid.appendChild(card);
  }

  els.resultCount.textContent = `${filtered.length}件のレシピが見つかりました`;
  els.noResult.hidden = filtered.length !== 0;
}

function openModal(recipe) {
  els.modalBody.innerHTML = `
    <h2 id="modal-title">${recipe.title}</h2>
    <div class="recipe-meta">
      <span>${recipe.category}</span>
      <span>調理時間 ${recipe.time}分</span>
      <span>1人分</span>
    </div>
    <div class="recipe-tags">
      ${recipe.tags.map((t) => `<span>${t}</span>`).join('')}
    </div>
    <h4>材料（1人分）</h4>
    <ul>${recipe.ingredients.map((i) => `<li>${i}</li>`).join('')}</ul>
    <h4>作り方</h4>
    <ol>${recipe.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <div class="point-box"><strong>一人暮らしポイント: </strong>${recipe.point}</div>
  `;
  els.modalOverlay.hidden = false;
}

function closeModal() {
  els.modalOverlay.hidden = true;
}

function resetFilters() {
  state.keyword = '';
  state.category = '';
  state.time = '';
  state.activeTags.clear();
  els.keyword.value = '';
  els.category.value = '';
  els.time.value = '';
  document.querySelectorAll('.tag-chip.active').forEach((el) => el.classList.remove('active'));
  render();
}

els.keyword.addEventListener('input', (e) => {
  state.keyword = e.target.value;
  render();
});
els.category.addEventListener('change', (e) => {
  state.category = e.target.value;
  render();
});
els.time.addEventListener('change', (e) => {
  state.time = e.target.value;
  render();
});
els.resetBtn.addEventListener('click', resetFilters);
els.modalClose.addEventListener('click', closeModal);
els.modalOverlay.addEventListener('click', (e) => {
  if (e.target === els.modalOverlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

initFilters();
render();
