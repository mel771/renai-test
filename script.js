// 好感度演出デモ（最小限のJS）
// ・好感度は0-100で管理。localStorageに保存。
// ・アクションで増加。増加量に応じてハートを飛ばす、ポップ表示、画面振動、グローを切替。
// ・キーボードサポート: 1,2,3

(function(){
  const STORAGE_KEY = 'demo_affection_v1';
  let affection = parseInt(localStorage.getItem(STORAGE_KEY) || '50', 10);

  // DOM
  const meterFill = document.getElementById('meterFill');
  const meterText = document.getElementById('meterText');
  const meter = document.getElementById('meter');
  const sprite = document.getElementById('sprite');
  const particles = document.getElementById('particles');
  const srLive = document.getElementById('srLive');
  const scene = document.getElementById('scene');

  // 初期更新
  updateUI();

  // ボタン設定
  document.getElementById('talkBtn').addEventListener('click', ()=>doAction(3,'話しかけた'));
  document.getElementById('giftBtn').addEventListener('click', ()=>doAction(8,'プレゼントを渡した'));
  document.getElementById('dateBtn').addEventListener('click', ()=>doAction(15,'デートに誘った'));
  document.getElementById('resetBtn').addEventListener('click', ()=>{
    if (!confirm('好感度をリセットしますか？')) return;
    setAffection(50);
    announce('好感度をリセットしました。');
  });

  // キーボード
  window.addEventListener('keydown', (e)=>{
    if (e.key === '1') document.getElementById('talkBtn').click();
    if (e.key === '2') document.getElementById('giftBtn').click();
    if (e.key === '3') document.getElementById('dateBtn').click();
  });

  function doAction(delta, label){
    const old = affection;
    const added = clamp(delta);
    setAffection(affection + added);
    const diff = affection - old;
    if (diff > 0){
      spawnHearts(Math.min(12, Math.ceil(diff / 2))); // 差分に応じたハート数
      popNumber(`+${diff}`, {color:'#ff9eb6'});
      if (diff >= 10) screenShake();
      announce(`${label}。好感度が ${diff} 上がった。現在 ${affection}%。`);
    } else {
      announce(`${label}。変化はありませんでした。`);
    }
  }

  function clamp(v){ return Math.max(0, Math.min(100, v)); }

  function setAffection(v){
    affection = clamp(v);
    localStorage.setItem(STORAGE_KEY, String(affection));
    updateUI();
  }

  function updateUI(){
    const pct = affection + '%';
    meterFill.style.width = pct;
    meterText.textContent = pct;
    meter.setAttribute('aria-valuenow', String(affection));
    // グローはしきい値で制御（例: 70%以上で強め）
    sprite.classList.toggle('glow', affection >= 70);
  }

  // ハートをパーティクル生成
  function spawnHearts(count=6){
    for (let i=0;i<count;i++){
      const h = document.createElement('div');
      h.className = 'heart';
      // ランダムな横位置（ステージ幅の中心付近を基準）
      const x = 50 + (Math.random() - 0.5) * 40; // percent
      const left = `calc(${x}% + ${ (Math.random()-0.5)*40 }px)`;
      h.style.left = left;
      h.style.bottom = `${20 + Math.random()*40}px`;
      h.style.transform = `translateY(0) rotate(${ (Math.random()-0.5)*40 }deg)`;
      // ランダムにスケール
      h.style.width = `${28 + Math.random()*22}px`;
      h.style.height = h.style.width;
      // クリックやポインタによる邪魔を防ぐ
      particles.appendChild(h);
      // cleanup
      h.addEventListener('animationend', ()=>{ h.remove(); });
    }
  }

  // 浮上するポップ数（大きめの増加時に使う）
  function popNumber(text, opts = {}){
    const el = document.createElement('div');
    el.className = 'popnum';
    el.textContent = text;
    el.style.position = 'absolute';
    el.style.left = '68%';
    el.style.top = '64%';
    el.style.transform = 'translate(-50%,-50%)';
    el.style.fontWeight = '700';
    el.style.color = opts.color || '#fff';
    el.style.textShadow = '0 6px 14px rgba(0,0,0,0.45)';
    el.style.fontSize = '22px';
    el.style.pointerEvents = 'none';
    el.style.zIndex = 1200;
    // アニメーション（CSSなしなので簡易）
    particles.appendChild(el);
    // アニメーション via JS
    const start = performance.now();
    const dur = 900;
    function frame(now){
      const t = (now - start) / dur;
      if (t >= 1){ el.remove(); return; }
      const ease = 1 - Math.pow(1 - t, 3);
      el.style.opacity = String(1 - ease);
      el.style.transform = `translate(-50%,-${40 + ease*80}px) scale(${1 + ease*0.08})`;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // 画面振動（短時間）
  function screenShake(){
    scene.classList.add('shake');
    setTimeout(()=> scene.classList.remove('shake'), 420);
  }

  // スクリーンリーダー用テキスト
  function announce(text){
    srLive.textContent = text;
  }

})();