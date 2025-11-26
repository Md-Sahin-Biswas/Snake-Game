const board = document.querySelector('.board');

const startButton = document.querySelector('.btn-start')
const modal =document.querySelector('.modal')
const startGameModal = document.querySelector('.start-game')
const gameOverModal = document.querySelector('.game-over')
const restartButton = document.querySelector('.btn-restart')
const hightScoreElement= document.querySelector('#high-score')
const scoreElement= document.querySelector('#score')
const timeElement = document.querySelector('#time')


const blockHeight =30
const blockWidth = 30;

let highScore =localStorage.getItem('highScore')||0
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

// create blocks
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add('block');
        board.appendChild(block);

        blocks[`${row},${col}`] = block;
    }
}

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


// intervalId= setInterval(()=>{
   
//     render()
// },400)

startButton.addEventListener('click',()=>{
    modal.style.display='none';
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
       time=`${min}-${sec}`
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
 intervalId= setInterval(()=>{
     render()
    },300)
}

addEventListener('keydown',(event)=>{
    if(event.key=='ArrowUp'){
        direction='up'
    }else if(event.key=='ArrowRight'){
        direction='right'
    }else if(event.key=='ArrowLeft'){
        direction='left'
    }else if(event.key=='ArrowDown'){
        direction='down'
    }
})


