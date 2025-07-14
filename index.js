

//  player1 diceNumber
 let randomNumber = Math.random()*6;
 let diceNumber = Math.floor(randomNumber) + 1;

 
//  player2 diceNumber
let randomNumber1 = Math.random()*6;
 let diceNumber1 = Math.floor(randomNumber1) + 1;

//  Change player 1 dice image
 let randomDiceImage = document.querySelector('.img1');
 let randomImage1 = "dice" + diceNumber +".png";
 
 randomDiceImage.setAttribute("src","./images/" + randomImage1)
 


 
//  Change player 2 dice image
 let randomDiceImage2 = document.querySelector('.img2');
 let randomImage2 = 'dice' + diceNumber1 +'.png';
 
 randomDiceImage2.setAttribute("src","./images/" + randomImage2)
// scoreBoard
 let scoreBoard = document.getElementById('board');
 if(diceNumber>diceNumber1){
    scoreBoard.innerHTML=('Player1 wins');
    
 }
 else if( diceNumber<diceNumber1){
    scoreBoard.innerHTML=('player2 wins')
 }
       
 else {
    scoreBoard.innerHTML=('it is a draw')
 }