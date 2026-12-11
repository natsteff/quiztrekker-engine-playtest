// Shared question structure: inputs precede reference media in DOM and visual order.
// Callers supply escaped/trusted markup; this helper does not accept raw user text.
export function questionBody({question,answer='',media='',notes='',round=''}){
 return `<h2 class="game-question">${question}</h2><section id="answerArea" class="answers answer-area" aria-label="Answer controls">${answer}</section><div id="questionMedia" class="question-media">${media}</div>${round}${notes?`<div class="question-notes">${notes}</div>`:''}`;
}
export function questionLayout({header,...body}){
 return `<div class="challenge-head game-controls">${header}</div><section id="questionResult" class="game-results" aria-label="Answer result" hidden></section>${questionBody(body)}`;
}
export function revealQuestionResult(document,{mapInput=false}={}){
 const $=id=>document.getElementById(id),result=$('questionResult');
 // Preserve the live map and its revealed colors; do not rebuild or clone it.
 if(mapInput){const card=$('answerArea').querySelector('.card');if(card)$('questionMedia').append(card);}
 $('answerArea').hidden=true;$('nextQuestion').hidden=false;
 result.append($('nextQuestion'),$('feedback'));result.hidden=false;
 if(!document.querySelector('dialog[open]'))$('nextQuestion').focus({preventScroll:true});
 $('game').scrollTop=0;
}
