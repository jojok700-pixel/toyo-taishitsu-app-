/* 東洋ケアラボ｜患者説明用鍼灸ガイド v1.0
   既存の採点・結果計算には触れず、描画後の体質傾向だけを参照します。 */
(() => {
  'use strict';
  const DATA = {
    '気虚': {topic:'疲れやすさ・活動後の消耗感', approach:'疲れやすさや休息の取り方を確認し、刺激の強さを調整しながら施術の方針を考えます。', example:'疲れ方や睡眠の状態を確認して、無理のない刺激から考えていきましょう。', discuss:'疲れが出やすい時間帯・食事・睡眠・服薬や既往歴'},
    '気滞': {topic:'緊張・張り・気分で変化する不調', approach:'首肩や背中などの緊張、痛みの部位と変化を評価し、リラックスできる施術を検討します。', example:'緊張しやすいところや、楽になる姿勢を確認しながら施術方法を相談しましょう。', discuss:'痛み・張りの場所、ストレスや睡眠との関係'},
    '血虚': {topic:'疲労感・乾燥などの気がかり', approach:'東洋医学の「血虚」という考え方を説明しつつ、実際の体調や既往歴も確認して無理のない施術を検討します。', example:'気になる不調の経過を伺い、体の状態を確認してから施術を考えます。', discuss:'めまい・動悸・息切れの有無、食事、既往歴'},
    '瘀血': {topic:'長引くこわばりや痛み', approach:'痛みがどこに、いつから、どのようにあるかを確認し、施術の適否を含めて検討します。', example:'痛みの出方や動きとの関係を確認して、ケアの方法を考えます。', discuss:'痛みの経過、外傷、あざ・出血傾向、抗凝固薬の使用'},
    '痰湿': {topic:'重だるさ・むくみなどの気がかり', approach:'重だるさの背景にある生活習慣や体調を確認します。むくみは原因の確認が優先される場合があります。', example:'重だるさの出方や、むくみがいつからあるかを一緒に確認しましょう。', discuss:'むくみの急な変化、息切れ、体重変化、持病・服薬'},
    '陰虚': {topic:'ほてり・乾燥・眠りの悩み', approach:'暑がり感・乾燥感・睡眠の状況を確認し、体調に合わせた刺激量を考えます。', example:'ほてりや睡眠の悩みを伺い、刺激が負担にならないよう調整します。', discuss:'発熱・寝汗、睡眠、飲水、服薬'},
    '陽虚': {topic:'冷え・疲れやすさ', approach:'冷えの範囲や日常への影響、既往歴を確認し、安全な刺激方法を検討します。温熱刺激を使う場合も皮膚状態を確かめます。', example:'冷える場所や時間帯を確認し、心地よく受けられる方法を相談しましょう。', discuss:'冷えの急な変化、感覚低下、皮膚状態、既往歴'},
    '精虚': {topic:'体力や回復力についての気がかり', approach:'生活の変化や疲れの程度を聞き取り、年齢だけで判断せず、全身状態を確かめて施術を考えます。', example:'最近の体力の変化を確認し、今の状態に無理のない方法を考えます。', discuss:'疲労の経過、睡眠、体重変化、既往歴'}
  };
  const panel = document.querySelector('#result');
  if (!panel) return;
  const style = document.createElement('style');
  style.textContent = `
#patientAcupunctureGuide{margin:24px 0 20px;border:2px solid #c59b52;border-radius:20px;overflow:hidden;background:#fffaf0;color:#273f35;box-shadow:0 10px 25px #1b433020;line-height:1.75}
#patientAcupunctureGuide .pag-head{background:linear-gradient(125deg,#103e3b,#21644c);padding:21px 18px;color:#fff0ca}
#patientAcupunctureGuide .pag-head small{letter-spacing:.14em;color:#dfc48a;font-weight:700}
#patientAcupunctureGuide .pag-head h2{font-size:clamp(22px,5vw,27px);margin:7px 0 5px;color:#fff6da!important;font-family:'Yu Mincho',serif;border:0;padding:0}
#patientAcupunctureGuide .pag-head p{margin:0;color:#e2e9dd;font-size:14px}
#patientAcupunctureGuide .pag-body{padding:16px}
#patientAcupunctureGuide .pag-card{background:#fffdf8;border:1px solid #e3d4ba;padding:16px;border-radius:14px;margin-bottom:12px}
#patientAcupunctureGuide h3{font-size:17px;margin:0 0 7px;color:#185440}
#patientAcupunctureGuide p{margin:4px 0 10px;overflow-wrap:anywhere}
#patientAcupunctureGuide .pag-pill{display:inline-block;background:#e7efdf;padding:4px 11px;border-radius:30px;color:#215540;font-size:13px;font-weight:700;margin-bottom:9px}
#patientAcupunctureGuide .pag-note{font-size:13px;color:#546156;border-top:1px solid #ddcba8;padding-top:10px}
#patientAcupunctureGuide .pag-summary{white-space:pre-line;background:#f5f0e5;border-radius:12px;padding:13px;margin:10px 0;font-size:14px}
#patientAcupunctureGuide .pag-copy{display:block;width:100%;background:#165440;color:white!important;border:1px solid #c7a36c;border-radius:11px;padding:12px 14px;font-size:15px;font-weight:700;cursor:pointer;min-height:46px}
#patientAcupunctureGuide .pag-copy:focus-visible{outline:3px solid #d6a84a;outline-offset:3px}
`;
  document.head.append(style);
  const section = document.createElement('section');
  section.id='patientAcupunctureGuide';
  section.setAttribute('aria-label','あなたに合った鍼灸ケア');
  // A dedicated patient-facing section is intentionally inserted before the long-form report.
  panel.querySelector('.v07-podium')?.after(section);
  if (!section.parentNode) panel.querySelector('#scoreList')?.before(section);
  if (!section.parentNode) panel.append(section);

  function el(tag, cls, txt) {
    const n=document.createElement(tag);
    if(cls) n.className=cls;
    if(txt !== undefined)n.textContent=txt;
    return n;
  }
  function render(){
    const t=document.getElementById('resultTitle')?.textContent || '';
    const title=t.trim();
    const selected=[];
    const podium=[...document.querySelectorAll('#podium .podium-caption strong')];
    const firstScore=podium.length ? (podium[0].textContent.match(/(\d+)\s*\/\s*6/)||[])[1] : null;
    if(title.includes('中庸')||title.includes('目立つ傾向はありません')) {
      // no constitution-specific therapy from a low-score or no-signal result
    }else if(title.includes('複数タイプ') && firstScore){
      for(const n of podium){
        const label=n.textContent||'';
        const name=Object.keys(DATA).find(x=>label.startsWith(x));
        const s=(label.match(/(\d+)\s*\/\s*6/)||[])[1];
        if(name && s===firstScore && !selected.includes(name))selected.push(name);
      }
    }else{
      const name=Object.keys(DATA).find(x=>title.startsWith(x));
      if(name)selected.push(name);
    }
    section.replaceChildren();
    const head=el('div','pag-head');
    head.append(el('small',null,'PATIENT × ACUPUNCTURIST'),el('h2',null,'あなたに合った鍼灸ケア'),el('p',null,'患者さんと鍼灸師が、一緒に見る説明ガイド'));
    const body=el('div','pag-body');
    section.append(head,body);
    const intro=el('div','pag-card');
    intro.append(el('h3',null,selected.length?'今回の回答から考えること':'まずは、今の体調から相談しましょう'));
    intro.append(el('p',null,selected.length?'以下は東洋医学の体質分類を使った一般的な説明例です。実際に鍼をする部位や方法は、鍼灸師が問診・身体所見を確認して判断します。':'今回の回答では特定の体質に絞れません。施術が必要かどうかも含め、気になる症状や生活上の困りごとを鍼灸師に相談してください。'));
    body.append(intro);
    const samples=[];
    for (const name of selected.slice(0,3)) {
      const d=DATA[name];
      const card=el('div','pag-card');
      card.append(el('span','pag-pill',name+' 傾向'),el('h3',null,'気になるテーマ：'+d.topic),el('p',null,'鍼灸では：'+d.approach));
      card.append(el('h3',null,'先生からの説明例'),el('p',null,'「'+d.example+'」'));
      body.append(card);
      samples.push(`${name}傾向：${d.topic}\n確認したいこと：${d.discuss}`);
    }
    const handoff=el('div','pag-card');
    handoff.append(el('h3',null,'鍼灸師に見せるときは'));
    const note = selected.length ? `今回の体質チェック：${selected.join('・')}傾向\n${samples.join('\n')}` : '体質チェックでは特定の傾向を強調しませんでした。症状と経過から相談したいです。';
    handoff.append(el('p',null,'結果を一緒に見ながら、気になる症状・いつから続いているか・持病や服薬を伝えましょう。'));
    const summary=el('div','pag-summary',note);
    handoff.append(summary);
    const btn=el('button','pag-copy','説明メモをコピー');btn.type='button';
    btn.addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText(note);btn.textContent='コピーしました';}
      catch {btn.textContent='上のメモを長押ししてコピーしてください';}
    });
    handoff.append(btn);
    body.append(handoff);
    body.append(el('p','pag-note','この表示だけで鍼の適応・効果・ツボを決定するものではありません。強い痛み、急な麻痺、胸痛、呼吸困難、急なむくみなどがあるときは施術相談より医療機関での評価を優先してください。'));
  }
  // The existing app shows #result only after all calculation and reporting is complete.
  new MutationObserver(()=>{
    if(!panel.classList.contains('hidden'))render();
  }).observe(panel,{attributes:true,attributeFilter:['class']});
  if(!panel.classList.contains('hidden'))render();
})();
