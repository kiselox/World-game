const letters = document.querySelectorAll('.scoreboard-letter');
const loadingDiv = document.querySelector('.info-bar');
const ANSWER_LENGTH = 5;
const ROUNDS = 6;

async function init(){
    let currentGuess = '';
    let currentRow = 0;
    let isLoading = true;

    const res = await fetch("https://words.dev-apis.com/word-of-the-day?random=1");
    const resObj = await res.json();
    const word = resObj.word.toUpperCase();
    const wordParts = word.split("");
    isLoading = false;
    setLoading(false);
    
    let done = false;

    console.log(word);




    function addLetter(letter){
        if(currentGuess.length< ANSWER_LENGTH){
            currentGuess +=letter;
        } else{
            currentGuess = currentGuess.substring(0, currentGuess.length - 1) + letter;
            //replace last letter
        }

        letters[ANSWER_LENGTH * currentRow + currentGuess.length - 1].innerText = letter;
    }

    async function commit(){
        if(currentGuess.length !== ANSWER_LENGTH){
            return;
        }




        isLoading = true;
        setLoading(true);
        const res = await fetch("https://words.dev-apis.com/validate-word", {
            method: "POST",
            body: JSON.stringify({word: currentGuess}),
        });
        const resObj = await res.json();
        const validWord = resObj.validWord;

        isLoading = false;
        setLoading(false);

        if(!validWord){
            markInvalidWord();
            return;
        }


        const guessParts = currentGuess.split("");
        const map = makeMap(wordParts);
        console.log(map);


        for(let i = 0; i<ANSWER_LENGTH; i++){
            if (guessParts[i] === wordParts[i]){
                letters[ANSWER_LENGTH * currentRow + i].classList.add("correct");
                map[guessParts[i]]--;
            }
        }

        for (let i = 0; i < ANSWER_LENGTH; i++) {
            const letter = guessParts[i];
            if (guessParts[i] === wordParts[i]){
                //do nothing
            } else if(wordParts.includes(guessParts[i]) && map[guessParts[i]]>0) {
                letters[ANSWER_LENGTH * currentRow + i].classList.add("close");
                map[guessParts[i]]--;
            } else {
                letters[ANSWER_LENGTH * currentRow + i].classList.add("wrong");
            }
        }


        


        



        currentRow++;
        
        if (currentRow === ROUNDS) {
            alert('You lose! The word was ' + word);
            done = true;
            return;
        } else if (currentGuess === word){
            alert("you win!");
            document.querySelector('.brand').classList.add('winner');
            done = true;
            return;
        }
        currentGuess= '';

    }

    function backspace(){
        letters[ANSWER_LENGTH * currentRow + currentGuess.length - 1].innerText = '';
        currentGuess = currentGuess.substring(0, currentGuess.length - 1);

    }

    function markInvalidWord(){
        // alert("not a valid word");
        for(let i = 0; i < ANSWER_LENGTH; i++){
            letters[ANSWER_LENGTH * currentRow + i].classList.remove("invalid");
            setTimeout(() => {
                letters[ANSWER_LENGTH * currentRow + i].classList.add("invalid");
            }, 10);
        }
        
    }

    document.addEventListener('keydown', function handleKeyPress (event) {

        if(done || isLoading){
            return;
        }

        const action = event.key;
        console.log(event.key);
        if (action=== 'Enter'){
            commit();
        }else if(action==='Backspace'){
            backspace();
        }else if(isLetter(action)){
            addLetter(action.toUpperCase());
        } else{
            //do nothing
        }
        
    });

}

function isLetter(letter) {
  return /^[a-zA-Z]$/.test(letter);
}

function setLoading(isLoading){
    loadingDiv.classList.toggle('show', isLoading);
}

function makeMap(array){
    const obj = {};
    for (let i=0; i<array.length; i++){
        const letter = array[i];
        if(obj[letter]){
            obj[letter]++;
        } else {
            obj[letter] = 1;
        }
        
    }
    return obj;
}

init();
