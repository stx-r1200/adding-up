'use strict';

// FXクイズの問題データ
// category: 'term'(FX用語) | 'rate'(レート・通貨計算)
const QUIZ_DATA = [
  // ---------- 用語問題 ----------
  {
    category: 'term',
    question: '「スプレッド」とは何を指す用語?',
    choices: [
      '売値(Bid)と買値(Ask)の差額',
      '取引にかかる税金',
      '1日の値幅の合計',
      '証拠金の割合'
    ],
    answerIndex: 0,
    explanation: 'スプレッドは買値(Ask)と売値(Bid)の差のことで、実質的な取引コストになります。'
  },
  {
    category: 'term',
    question: '為替レートの最小変動単位を表す言葉はどれ?',
    choices: ['ロット', 'pips(ピップス)', 'スワップ', 'マージン'],
    answerIndex: 1,
    explanation: 'pips(ピップス)はレートの最小変動単位で、例えばドル円では0.01円 = 1pipsです。'
  },
  {
    category: 'term',
    question: '「レバレッジ」の説明として正しいものはどれ?',
    choices: [
      '預けた証拠金の何倍もの金額で取引できる仕組み',
      '通貨を発行する中央銀行の政策金利',
      '2つの通貨の金利差から生じる調整額',
      '注文が約定するまでの時間'
    ],
    answerIndex: 0,
    explanation: 'レバレッジは証拠金を担保に、その何倍もの金額の取引を可能にする仕組みです。ハイレバレッジほど損益も大きくなります。'
  },
  {
    category: 'term',
    question: '含み損が一定水準を超えると、強制的にポジションが決済される仕組みを何という?',
    choices: ['スワップ運用', 'ロスカット', '両建て', 'ナンピン'],
    answerIndex: 1,
    explanation: 'ロスカットは損失の拡大を防ぐため、証拠金維持率が一定水準を下回ると強制的に決済される仕組みです。'
  },
  {
    category: 'term',
    question: '2国間の政策金利差によって毎日発生する損益を何という?',
    choices: ['スプレッド', 'スワップポイント', 'キャリー損失', 'ボラティリティ'],
    answerIndex: 1,
    explanation: 'スワップポイントは、売買した2通貨間の金利差から生じる損益で、ポジション保有中は原則毎日発生します。'
  },
  {
    category: 'term',
    question: '取引の担保として業者に預けるお金を何という?',
    choices: ['証拠金', '手数料', '配当金', '元本'],
    answerIndex: 0,
    explanation: '証拠金はレバレッジ取引を行う際の担保となるお金です。'
  },
  {
    category: 'term',
    question: '「ロング」と呼ばれる取引はどちらの意味?',
    choices: ['売り建てること', '買い建てること', '両建てすること', '決済すること'],
    answerIndex: 1,
    explanation: 'ロング(買い建て)は将来値上がりを見込んで買うポジション。逆に売り建てはショートと呼びます。'
  },
  {
    category: 'term',
    question: '現在のレートで即座に売買を成立させる注文方法はどれ?',
    choices: ['指値注文', '逆指値注文', '成行注文', 'IFD注文'],
    answerIndex: 2,
    explanation: '成行注文はレートを指定せず、現在の市場価格ですぐに約定させる注文方法です。'
  },
  {
    category: 'term',
    question: '証拠金維持率が低下し、追加の証拠金入金を求められることを何という?',
    choices: ['マージンコール(追証)', 'ロールオーバー', 'スリッページ', 'ヘッジ'],
    answerIndex: 0,
    explanation: 'マージンコール(追証)は証拠金維持率が一定水準を下回った際に、追加入金を求められる警告です。'
  },
  {
    category: 'term',
    question: '「ドル円(USD/JPY)」の表記で、USDのことを何と呼ぶ?',
    choices: ['決済通貨(クオート通貨)', '基軸通貨(ベース通貨)', '媒介通貨', '第三国通貨'],
    answerIndex: 1,
    explanation: '通貨ペアの左側(USD)を基軸通貨(ベース通貨)、右側(JPY)を決済通貨(クオート通貨)と呼びます。'
  },
  {
    category: 'term',
    question: '米ドルを介さない、円と米ドル以外の通貨の組み合わせ(例:EUR/GBP)を何という?',
    choices: ['クロス通貨ペア', 'メジャー通貨ペア', 'エキゾチック通貨ペア', 'ペッグ通貨'],
    answerIndex: 0,
    explanation: 'USD/JPYのような米ドル絡みではないペアはクロス通貨ペア(クロス円など)と呼ばれます。'
  },
  {
    category: 'term',
    question: '「円安」とはどのような状態?',
    choices: [
      '円の価値が他通貨に対して上がること',
      '円の価値が他通貨に対して下がること',
      '円の発行量が減ること',
      '日本の金利が上がること'
    ],
    answerIndex: 1,
    explanation: '円安は円の価値が下がり、同じ外貨を買うのにより多くの円が必要になる状態です(例: 140円→150円)。'
  },
  {
    category: 'term',
    question: 'チャート分析で使われる「レジスタンスライン」とは?',
    choices: [
      '価格が上昇しにくい抵抗となる価格帯',
      '価格が下落しにくい支持となる価格帯',
      '取引量の平均線',
      '金利の推移を示す線'
    ],
    answerIndex: 0,
    explanation: 'レジスタンスライン(抵抗線)は、その価格帯で上値が抑えられやすいポイントを示します。逆はサポートライン(支持線)です。'
  },
  {
    category: 'term',
    question: '各国の経済指標や金利政策など経済の基礎的要因を分析する手法を何という?',
    choices: ['テクニカル分析', 'ファンダメンタルズ分析', 'センチメント分析', 'アルゴリズム分析'],
    answerIndex: 1,
    explanation: 'ファンダメンタルズ分析は金利・GDP・雇用統計など経済の基礎的要因から相場を予測する手法です。'
  },
  {
    category: 'term',
    question: '注文を出してから約定するまでの間に発生するレートのずれを何という?',
    choices: ['スリッページ', 'オーバーシュート', 'ギャップ', 'ドローダウン'],
    answerIndex: 0,
    explanation: 'スリッページは注文時と約定時のレートの差(ずれ)のことで、相場急変時に発生しやすくなります。'
  },

  // ---------- レート・通貨計算問題 ----------
  {
    category: 'rate',
    question: '通貨コード「EUR」が表す通貨はどれ?',
    choices: ['英ポンド', 'ユーロ', '豪ドル', 'スイスフラン'],
    answerIndex: 1,
    explanation: 'EURはユーロ(欧州単一通貨)の通貨コードです。'
  },
  {
    category: 'rate',
    question: '通貨コード「GBP」が表す通貨はどれ?',
    choices: ['英ポンド', 'カナダドル', 'ニュージーランドドル', '人民元'],
    answerIndex: 0,
    explanation: 'GBPは英ポンド(グレートブリテン・ポンド)の通貨コードです。'
  },
  {
    category: 'rate',
    question: '通貨コード「CHF」が表す通貨はどれ?',
    choices: ['スイスフラン', 'スウェーデンクローナ', '中国人民元', '香港ドル'],
    answerIndex: 0,
    explanation: 'CHFはスイスフランの通貨コードです。安全資産として買われやすい通貨とされます。'
  },
  {
    category: 'rate',
    question: '通貨コード「AUD」が表す通貨はどれ?',
    choices: ['オーストラリアドル', 'アルゼンチンペソ', 'オーストリアシリング', 'アラブディルハム'],
    answerIndex: 0,
    explanation: 'AUDはオーストラリアドルの通貨コードです。資源国通貨として知られます。'
  },
  {
    category: 'rate',
    question: '通貨コード「CNY」が表す通貨はどれ?',
    choices: ['韓国ウォン', '中国人民元', '台湾ドル', 'タイバーツ'],
    answerIndex: 1,
    explanation: 'CNYは中国の通貨、人民元(元)の通貨コードです。'
  },
  {
    category: 'rate',
    question: '1ドル=150円のとき、300ドルは何円?',
    choices: ['30,000円', '45,000円', '15,000円', '60,000円'],
    answerIndex: 1,
    explanation: '300ドル × 150円 = 45,000円です。'
  },
  {
    category: 'rate',
    question: '1ドル=150円のとき、15,000円は何ドル?',
    choices: ['10ドル', '100ドル', '150ドル', '1,000ドル'],
    answerIndex: 1,
    explanation: '15,000円 ÷ 150円 = 100ドルです。'
  },
  {
    category: 'rate',
    question: 'ドル円が150.00円から140.00円になった。これは円高・円安どちら?',
    choices: ['円高', '円安', '変化なし', 'ドル建てでは判断不可'],
    answerIndex: 0,
    explanation: '同じ1ドルを買うのに必要な円が少なくなった(150円→140円)ため、円の価値が上がった=円高です。'
  },
  {
    category: 'rate',
    question: 'ドル円が140.00円から152.00円になった。これは円高・円安どちら?',
    choices: ['円高', '円安', '変化なし', '判断不可'],
    answerIndex: 1,
    explanation: '同じ1ドルを買うのに必要な円が増えた(140円→152円)ため、円の価値が下がった=円安です。'
  },
  {
    category: 'rate',
    question: 'ドル円のレートが150.00円から150.25円に動いた。これは何pips?',
    choices: ['0.25pips', '2.5pips', '25pips', '250pips'],
    answerIndex: 2,
    explanation: '円絡みの通貨ペアでは0.01円=1pipsのため、0.25円の変動は25pipsです。'
  },
  {
    category: 'rate',
    question: 'Bid(売値)が149.95円、Ask(買値)が150.00円のとき、スプレッドは何pips?',
    choices: ['0.5pips', '5pips', '50pips', '500pips'],
    answerIndex: 1,
    explanation: '150.00 − 149.95 = 0.05円で、円絡みペアでは0.01円=1pipsなので5pipsとなります。'
  },
  {
    category: 'rate',
    question: 'USD/JPY = 150.00、EUR/USD = 1.10 のとき、EUR/JPYのレートは?',
    choices: ['約136.36円', '約148.90円', '約151.10円', '約165.00円'],
    answerIndex: 3,
    explanation: 'EUR/JPY = EUR/USD × USD/JPY = 1.10 × 150.00 = 165.00円です。'
  },
  {
    category: 'rate',
    question: '証拠金10万円、レバレッジ25倍のとき、最大で取引できる金額は?',
    choices: ['25万円', '100万円', '250万円', '2,500万円'],
    answerIndex: 2,
    explanation: '10万円 × 25倍 = 250万円までの取引が可能です。'
  },
  {
    category: 'rate',
    question: '1万通貨のドル円取引で、レートが150.00円から150.50円に上昇した(買いポジション)。損益はいくつ?',
    choices: ['+500円', '+5,000円', '+50,000円', '−5,000円'],
    answerIndex: 1,
    explanation: '変動幅0.50円 × 10,000通貨 = 5,000円の利益です(買いポジションでレート上昇のため)。'
  },
  {
    category: 'rate',
    question: '通貨コード「NZD」が表す通貨はどれ?',
    choices: ['ノルウェークローネ', 'ニュージーランドドル', 'ナイジェリアナイラ', '南アフリカランド'],
    answerIndex: 1,
    explanation: 'NZDはニュージーランドドルの通貨コードです。'
  }
];
