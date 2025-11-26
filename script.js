// existing selects (kept)
const board = document.querySelector('.board');
const startButton = document.querySelector('.btn-start')
const modal =document.querySelector('.modal')
const startGameModal = document.querySelector('.start-game')
const gameOverModal = document.querySelector('.game-over')
const restartButton = document.querySelector('.btn-restart')
const hightScoreElement= document.querySelector('#high-score')
const scoreElement= document.querySelector('#score')
const timeElement = document.querySelector('#time')

// NEW selectors for mobile controls
const btnUp = document.querySelector('.btn-up')
const btnDown = document.querySelector('.btn-down')
const btnLeft = document.querySelector('.btn-left')
const btnRight = document.querySelector('.btn-right')

// other vars
const blockHeight =30
const blockWidth = 30;

let highScore = parseInt(localStorage.getItem('highScore')) || 0; // parseInt
let score=0;
let time=`00-00`;
hightScoreElement.innerText=highScore

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId=null;
let timerInervalId=null;

let food ={x:Math.floor(Math.random()*rows),y:Math.floor(Math.random()*cols)}

const blocks = [];
let snake = [
    { x: 1, y: 3 },
];

let direction ='down'

// create blocks (your existing code)
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add('block');
        board.appendChild(block);

        blocks[`${row},${col}`] = block;
    }
}

/* ---------- helper: safeDirectionChange ----------
   Prevent immediate 180° reversal when snake length > 1 */
function safeSetDirection(newDir){
  if (snake.length > 1) {
    const head = snake[0];
    const neck = snake[1];
    // current vector from head to neck
    const vx = neck.x - head.x;
    const vy = neck.y - head.y;
    // if newDir would reverse into neck, ignore
    if (newDir === 'up' && vx === 1) return;
    if (newDir === 'down' && vx === -1) return;
    if (newDir === 'left' && vy === 1) return;
    if (newDir === 'right' && vy === -1) return;
  }
  direction = newDir;
}

/* ---------- render and other logic (unchanged) ---------- */
function render() {
    let head = null;

    blocks[`${food.x},${food.y}`].classList.add('food');

    // movement
    if(direction==="left"){ 
        head={x:snake[0].x,y:snake[0].y-1}
    }else if(direction==='right'){
        head={x:snake[0].x,y:snake[0].y+1}
    }else if(direction==='down'){
        head={x:snake[0].x+1,y:snake[0].y}
    }else if(direction==='up'){
        head={x:snake[0].x-1,y:snake[0].y}
    }

    // boundary
    if (head.x<0 || head.x>=rows || head.y<0 || head.y>=cols){
        clearInterval(intervalId)
        clearInterval(timerInervalId)
        modal.style.display='flex'
        startGameModal.style.display='none'
        gameOverModal.style.display='flex'
        return;
    }

    // remove current snake blocks
    snake.forEach(seg=>{
        blocks[`${seg.x},${seg.y}`].classList.remove("fill");
    });

    // FOOD EAT LOGIC
    if(head.x === food.x && head.y === food.y){

        score += 10;
        scoreElement.innerText = score;

        if(score>highScore){
            highScore=score
            localStorage.setItem('highScore',highScore.toString())
        }

        blocks[`${food.x},${food.y}`].classList.remove('food');

        // new food
        food = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };
        blocks[`${food.x},${food.y}`].classList.add('food');

        snake.unshift(head); // ONLY ONCE
    }
    else {
        snake.unshift(head);
        snake.pop();
    }

    // render snake
    snake.forEach(seg=>{
        blocks[`${seg.x},${seg.y}`].classList.add("fill");
    });
}

/* ---------- Start / Restart logic (unchanged except clearing timers on restart) ---------- */

startButton.addEventListener('click',()=>{
    modal.style.display='none';
    if(intervalId) clearInterval(intervalId);
    if(timerInervalId) clearInterval(timerInervalId);

    intervalId= setInterval(()=>{
     render()
    },300)
    timerInervalId=setInterval(() => {
       let [min,sec] =time.split('-').map(Number)
       if(sec==59){
        min+=1
        sec=0
       }else{
        sec+=1
       }
       // pad to two digits
       const mm = String(min).padStart(2,'0')
       const ss = String(sec).padStart(2,'0')
       time=`${mm}-${ss}`
       timeElement.innerText= time
    },1000 );
})

restartButton.addEventListener('click',restartGame)

function restartGame(){
    blocks[`${food.x},${food.y}`].classList.remove('food')
    snake.forEach(segment =>{
        blocks[`${segment.x},${segment.y}`].classList.remove("fill");
      })
      score=0
      time=`00-00`
      scoreElement.innerText=score
      timeElement.innerText=time
      hightScoreElement.innerText=highScore

    modal.style.display='none';
    direction='down'
    snake=[{x:1, y:3}]
    food ={x:Math.floor(Math.random()*rows),y:Math.floor(Math.random()*cols)}
    if(intervalId) clearInterval(intervalId);
    intervalId= setInterval(()=>{
         render()
    },300)
}

/* ---------- Keyboard support (unchanged) ---------- */
addEventListener('keydown',(event)=>{
    if(event.key=='ArrowUp'){
        safeSetDirection('up')
    }else if(event.key=='ArrowRight'){
        safeSetDirection('right')
    }else if(event.key=='ArrowLeft'){
        safeSetDirection('left')
    }else if(event.key=='ArrowDown'){
        safeSetDirection('down')
    }
})

/* ---------- Mobile button taps ---------- */
if (btnUp) btnUp.addEventListener('touchstart', (e)=>{ e.preventDefault(); safeSetDirection('up'); });
if (btnDown) btnDown.addEventListener('touchstart', (e)=>{ e.preventDefault(); safeSetDirection('down'); });
if (btnLeft) btnLeft.addEventListener('touchstart', (e)=>{ e.preventDefault(); safeSetDirection('left'); });
if (btnRight) btnRight.addEventListener('touchstart', (e)=>{ e.preventDefault(); safeSetDirection('right'); });

// also support clicks (desktop/tablet)
if (btnUp) btnUp.addEventListener('click', ()=> safeSetDirection('up'));
if (btnDown) btnDown.addEventListener('click', ()=> safeSetDirection('down'));
if (btnLeft) btnLeft.addEventListener('click', ()=> safeSetDirection('left'));
if (btnRight) btnRight.addEventListener('click', ()=> safeSetDirection('right'));

/* ---------- Swipe detection (touchstart/touchend) ---------- */
let touchStartX = 0;
let touchStartY = 0;
const SWIPE_THRESHOLD = 20; // pixels

board.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
  // prevent page scroll while playing
  e.preventDefault();
}, {passive: false});

board.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
    if (dx > 0) safeSetDirection('right'); else safeSetDirection('left');
  } else if (Math.abs(dy) > SWIPE_THRESHOLD) {
    if (dy > 0) safeSetDirection('down'); else safeSetDirection('up');
  }
  e.preventDefault();
}, {passive: false});
