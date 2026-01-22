const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#000000',
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  },
  scene: {
    preload,
    create,
    update
  }
};

let player;
let balls;
let score = 0;
let scoreText;
let gameOverText;
let cursors;
let keys;
let gameOverFlag = false;
let lastBallX = 400;

const PLAYER_SPEED = 550;
const BALL_BASE_SPEED = 180;
const BALL_SPEED_INCREASE = 3;

new Phaser.Game(config);

function preload() {
  this.load.image('bg', 'https://labs.phaser.io/assets/skies/space3.png');
  this.load.image('player', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
  this.load.image('ball', 'https://labs.phaser.io/assets/sprites/shinyball.png');
}

function create() {
  score = 0;
  gameOverFlag = false;
  lastBallX = 400;

  this.add.image(400, 300, 'bg');

  player = this.physics.add.sprite(400, 540, 'player');
  player.setScale(0.9);
  player.setCollideWorldBounds(true);
  player.body.setSize(player.width * 0.8, player.height * 0.6);

  cursors = this.input.keyboard.createCursorKeys();
  keys = this.input.keyboard.addKeys('W,A,S,D');

  balls = this.physics.add.group();

  scoreText = this.add.text(16, 16, 'Score: 0', {
    fontSize: '20px',
    fill: '#ffffff'
  });

  gameOverText = this.add.text(200, 300, 'GAME OVER\nPress R to Restart', {
    fontSize: '32px',
    fill: '#ff4444',
    align: 'center'
  });
  gameOverText.setVisible(false);

  this.time.addEvent({
    delay: 450,
    callback: spawnBall,
    callbackScope: this,
    loop: true
  });

  this.physics.add.overlap(player, balls, catchBall, null, this);

  this.input.keyboard.on('keydown-R', () => {
    this.scene.restart();
  });
}

function update() {
  if (gameOverFlag) return;

  player.setVelocityX(0);

  if (cursors.left.isDown || keys.A.isDown) {
    player.setVelocityX(-PLAYER_SPEED);
  } else if (cursors.right.isDown || keys.D.isDown) {
    player.setVelocityX(PLAYER_SPEED);
  }

  balls.children.iterate(function (ball) {
    if (ball && ball.y > 620) {
      endGame.call(this);
    }
  }, this);
}

function spawnBall() {
  if (gameOverFlag) return;

  let x = lastBallX + Phaser.Math.Between(-120, 120);
  x = Phaser.Math.Clamp(x, 150, 650);
  lastBallX = x;

  const ball = balls.create(x, 0, 'ball');
  ball.setScale(0.9);
  ball.setAngularVelocity(200);
  ball.setVelocityY(BALL_BASE_SPEED + score * BALL_SPEED_INCREASE);
}

function catchBall(player, ball) {
  ball.destroy();
  score += 1;
  scoreText.setText('Score: ' + score);
}

function endGame() {
  gameOverFlag = true;
  this.physics.pause();
  gameOverText.setVisible(true);
}
