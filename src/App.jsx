import React, { Component } from 'react';
import { fakerEN as faker } from '@faker-js/faker';

import './App.css';

const defaultState = {
  prevQuestion: null,
  prevAnswer: null,
  currentAnswer: {
    computer: faker.word.sample().split(' ')[0].toLowerCase(),
    you: "",
  },
  usedWords: [],
  loading: "",
  error: "",
  convergence: false,
  counter: 0,
};

class App extends Component {
  constructor(props) {
    super(props);
    this.state = defaultState;
  }

  resetState = () => {
    this.setState(defaultState);
  };

  pickRandom = () => {
    const random = faker.word.sample().split(' ')[0].toLowerCase();
    this.setState({
      currentAnswer: {
        ...this.state.currentAnswer,
        you: random,
      },
    });
    this.updateGame(random);
  };

  submitWord = (event) => {
    event.preventDefault();
    if (this.nameInput) {
      this.nameInput.focus();
    }
    this.updateGame(this.state.currentAnswer.you.trim());
  };

  updateGame(word) {
    const currentAnswer = {
      computer: this.state.currentAnswer.computer,
      you: word,
    };
    if (currentAnswer.you === '') {
      this.setState({
        error: "You can't enter a blank word",
      });
      return;
    }
    if (this.state.usedWords.includes(currentAnswer.you.toLowerCase())) {
      this.setState({
        error: "That word has been used already",
      });
      return;
    }
    if (currentAnswer.you.includes(' ')) {
      this.setState({
        error: "single words only",
      });
      return;
    }
    try {
      window.ga('send', {
        hitType: 'event',
        eventCategory: 'Game',
        eventAction: 'submit',
        eventLabel: 'attempt',
      });
    } catch (e) {
      console.log('event failed to send');
    }

    if (currentAnswer.computer.toLowerCase() === currentAnswer.you.toLowerCase()) {
      try {
        window.ga('send', {
          hitType: 'event',
          eventCategory: 'Game',
          eventAction: 'submit',
          eventLabel: 'convergence',
          eventValue: this.state.counter,
        });
      } catch (e) {
        console.log('event failed to send');
      }
      this.setState({
        convergence: true,
      });
    }

    this.setState({
      prevAnswer: currentAnswer,
      prevQuestion: this.state.prevAnswer,
      currentAnswer: {
        computer: "",
        you: "",
      },
      usedWords: [
        ...this.state.usedWords,
        currentAnswer.you.toLowerCase(),
        currentAnswer.computer.toLowerCase(),
      ],
      error: "",
      counter: this.state.counter + 1,
    });

    fetch(
      `/api/play/${encodeURIComponent(currentAnswer.computer)}/${encodeURIComponent(currentAnswer.you)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
      .then((response) => response.json())
      .then((json) => {
        const topWord = this.getWord(json.words || []);
        this.setState((prevState) => ({
          currentAnswer: {
            ...prevState.currentAnswer,
            computer: topWord,
          },
        }));
      });
  }

  getWord = (wordList) => {
    const unusedWords = wordList.filter((wordObj) => {
      const word = wordObj.word;
      if (this.state.usedWords.includes(word.toLowerCase())) {
        return false;
      }
      return true;
    });
    return unusedWords[0] ? unusedWords[0].word : '';
  };

  updateWord = (event) => {
    this.setState({
      currentAnswer: {
        ...this.state.currentAnswer,
        you: event.target.value,
        error: false,
      },
    });
  };

  startScreen = () => (
    <div>
      <p> Convergence (aka Mind Meld) is a word association game. You are given two words and you respond by submitting a word that relates to both of them. For example...</p>
      <p style={{ textAlign: 'center' }}> <b>King</b> and <b>Son</b> becomes <b>Prince</b> </p>
      <p style={{ textAlign: 'center' }}> <b>Amphitheatre</b> and <b>Rome</b> becomes <b>Colosseum</b> </p>
      <p> You will be playing against a computer who will also submit a word. Then you associate again off those words. This is repeated until you both say the same word and <span role="img" aria-label="yay">🎉</span>  CONVERGENCE is achieved. </p>
      <p> To begin, first enter a word, or <a onClick={this.pickRandom}> choose a random one</a></p>
    </div>
  );

  wordForm = () => {
    const isDisabled = !this.state.currentAnswer.computer || !this.state.currentAnswer.you;
    return (
      <form className="ui big form" autoComplete="off" onSubmit={this.submitWord}>
        <div className="field">
          <div className="ui action input">
            <input
              ref={(input) => { this.nameInput = input; }}
              type="text"
              name="word"
              value={this.state.currentAnswer.you}
              onChange={this.updateWord}
            />
            <button
              className={`ui button${isDisabled ? ' disabled' : ''}`}
              disabled={isDisabled}
              type="submit"
            >
              Submit word
            </button>
          </div>
        </div>

        <p style={{ color: 'red' }}>{this.state.error}</p>
      </form>
    );
  };

  endGameState = () => (
    <div className="endgame">
      <h1 style={{ color: 'green' }}><span role="img" aria-label="yay">🎉</span>&nbsp;CONVERGENCE!</h1>
      <p> It took you {this.state.counter} attempts </p>
      <button type="button" className="ui button reset" onClick={this.resetState}> Reset game</button>
    </div>
  );

  answers = () => (
    <div style={{ textAlign: 'center' }}>
      {this.state.prevQuestion &&
      <p> The two words were <b>{this.state.prevQuestion.you}</b> and <b>{this.state.prevQuestion.computer}</b></p>
      }
      {!this.state.prevQuestion &&
      <p> You and the computer were both asked for words </p>
      }
      <div className="answer-turn">You said <h2>{this.state.prevAnswer.you}</h2></div>
      <div className="answer-turn">The computer said<h2>{this.state.prevAnswer.computer}</h2></div>
      {!this.state.convergence &&
        <p> Now think of a word that relates to both <b>{this.state.prevAnswer.you}</b> and <b>{this.state.prevAnswer.computer}</b></p>
      }
    </div>
  );

  render() {
    return (
      <div>
        <div className="game-header">
          <h1> Convergence with a Computer&nbsp;<span role="img" aria-label="robot face">🤖</span></h1>
          <div className="byline">
            <hr />
            <span>
              By <a href="http://dougneale.com">Doug</a>
            </span>
          </div>
        </div>
        <div className="ui padded grid convergence-grid">
          <div className="centered row">
            <div className="sixteen wide mobile ten wide tablet ten wide computer six wide large screen column">
              {!this.state.prevAnswer && this.startScreen()}
              {this.state.prevAnswer && this.answers()}
            </div>
          </div>
          <div className="centered row">
            <div className="sixteen wide mobile eight wide tablet four wide computer four wide large screen column">
              {!this.state.convergence && this.wordForm()}
              {this.state.convergence && this.endGameState()}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
