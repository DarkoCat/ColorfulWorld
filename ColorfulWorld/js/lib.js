/* CONSTANTS */
var CELL_COLOR =["gray-cell", "white-cell"];
var SQUARE_COLOR = ["transparent-square",
					"pink-square",
					"blue-square",
					"lightblue-square",
					"prue-square",
					"red-square",
					"gray-square",
					"yellow-square",
					"lightyellow-square",
					"orange-square",
					"green-square"];
var WAY4ARRAY = ["up","down","left","right"];
var UP = 0;
var DOWN = 1;
var LEFT = 2;
var RIGHT = 3;
var SQUARE_COUNT = 20;
var MAXTIME = 120;
var ROW = 15
var COLUMN = 23;
var FULL = 200;
var SPEC = "When you catch the score,your world lost colors little by little,and become gray.";


/* GLOAL VARIABLES */
var timer;
var sum = 0;
/* OBJECT ORIENTED FUNCTION */
var timeController;
// MAIN
$(function(){
	var GamePageObj = new GamePage();
	GamePageObj.initPage();
});

// GamePage Class
var GamePage = function(){
	this.gridObj = new Grid();
};
GamePage.prototype = {
	initPage: function () {
		var game = this;
		
		this.gridObj.init();
		this.gridObj.fillSquare();
		
		var reBut = new RePlayBut(game);
		reBut.init();
		
		timeController = new Timer(game);
		timeController.init();
		timeController.start();
	},
	gameStart: function () {
		
	},
	gameOver: function () {
		
	},
	rePlay: function () {
		this.gridObj.reset();
		timeController.init();
		timeController.reset();
		timeController.start();
	},
	closePage: function () {
		
	}
};

// RePlayButton Class
var RePlayBut = function(game){
	this.game = game;
}; 
RePlayBut.prototype = {
	init: function () {
		$('#replay').on('click',  $.proxy( this.game.rePlay, this.game ) );
		$('#again').on('click',  $.proxy( this.game.rePlay, this.game ) );
	}
};

// Grid Class
var Grid = function(){
	this.row = 15;
	this.column = 23;
};
Grid.prototype = {
	init: function () {
		var gridContent = $('#base-board');
		for (var i = 0; i <= this.row + 1; i++){
			var gridLevel = this.initLevel( i);
			gridContent.append(gridLevel);
		};
	},
	initLevel: function (row) {
		var gridLevel = $('<div class="grid-level" level="'+ row +'"></div>');
		if (row == 0  || row > this.row)
			gridLevel = $('<div class="grid-level-half"></div>');
			
		for (var i=0; i < this.column + 2; i++) {
			var color = (row + i) % 2;
			var gridCell = $('<div class="cell '+ CELL_COLOR[color] +'" cell="'+ i +'"></div>' );
			gridLevel.append(gridCell);
		};
		return gridLevel;
	},
	fillSquare: function (){
		var squareList = this.intiRandomSquareList();
		for (var i=0; i < squareList.length; i++) {
			squareList[i].init();
		};
	},
	intiRandomSquareList: function (){
		var randGenerator = new RandomGenerator();
		return randGenerator.getRandList();
	},
	reset: function(){
		$('#result').hide();
		$('#banner').attr("src","../img/title.png");
		$('#show').removeClass("grayworld");
		$('.cell').empty();
		this.fillSquare();
	}
};

// logic Class
var Logic = function(){
	
};
Logic.success = function (score,_4way,except) {
	if ( $.isArray(_4way) ){
		$(this.square).attr( WAY4ARRAY[0], _4way[0].x);
		$(this.square).attr( WAY4ARRAY[1], _4way[1].x);
		$(this.square).attr( WAY4ARRAY[2], _4way[2].y);
		$(this.square).attr( WAY4ARRAY[3], _4way[3].y);
	}
	
	if ( $.isArray(except) ){
		for (var i=0; i < 4; i++) {
		  	if ($.inArray(i,except) == -1){
		  		if(_4way[i].x != 0 && _4way[i].y != 0){
			  		$('.grid-level[level='+ _4way[i].x+'] > .cell[cell='+ _4way[i].y +']').empty();
			  		var squareTemp = new Square(_4way[i].x,_4way[i].y,0);
			  		squareTemp.init();
		  		}
		  	}
		};
	}
	sum = sum + score;
	$('#score').attr("value",sum);
	$('#score').text(sum);
	
	if (sum >= FULL) 
		Logic.result();
};
Logic.fail= function (){
	timeController.cut();
};
Logic.result = function () {
	$('#point').text(sum);
	if (sum >= FULL)
	{
		$('#show').addClass("grayworld");
		$('#spec').text(SPEC);
		$('#banner').attr("src","../img/titleG.png");
	}
	$('#result').show();
};
// Square Class
var Square = function(x,y,color){
	this.color = color;
	this.x = x;
	this.y = y;
	this.square;
};
Square.prototype = {
	init: function (){
		var squareColor = SQUARE_COLOR[this.color];
		this.square = $('<span class="square '+ squareColor +'" colorNo='+ this.color +' point-x="'+ this.x +'" point-y="'+ this.y +'"></span>');
		
		//clear logic bind
		if (this.color == 0){
			this.square.click( $.proxy( this.blast, this ) );
		}
		$('.grid-level[level='+ this.x +'] > .cell[cell='+ this.y +']').append(this.square);	
	},
	blast: function (){
		var _up,_down,_left,_right;
		var upColor = downColor = leftColor = rightColor = 0;
		var up = parseInt( $(this.square).attr(WAY4ARRAY[UP]) );
		var down = parseInt( $(this.square).attr(WAY4ARRAY[DOWN]) );
		var left = parseInt( $(this.square).attr(WAY4ARRAY[LEFT]) );
		var right = parseInt( $(this.square).attr(WAY4ARRAY[RIGHT]) );
		
		_up = isNaN( up ) ? this.x - 1 : up;
		_down = isNaN( down ) ? this.x + 1 : down; 
		_left = isNaN( left ) ? this.y - 1 : left;
		_right = isNaN( right ) ? this.y + 1 : right;
		
		//4way_up
		while(_up >= 1){
			if($('.square[point-x='+ _up +'][point-y='+ this.y +']').attr("colorNo") != 0)
			{
				upColor = parseInt($('.square[point-x='+ _up +'][point-y='+ this.y +']').attr("colorNo"));
				break;
			}
			_up--;
		}
		//4way_down
		while(_down <= ROW){
			if($('.square[point-x='+ _down +'][point-y='+ this.y +']').attr("colorNo") != 0)
			{
				downColor = parseInt($('.square[point-x='+ _down +'][point-y='+ this.y +']').attr("colorNo"));
				break;
			}
			_down++;
		}
		//4way_left
		while(_left >= 1){
			if($('.square[point-x='+ this.x +'][point-y='+ _left +']').attr("colorNo") != 0)
			{
				leftColor = parseInt($('.square[point-x='+ this.x +'][point-y='+ _left +']').attr("colorNo"));
				break;
			}
			_left--;
		}
		//4way_right
		while(_right <= COLUMN){
			if($('.square[point-x='+ this.x +'][point-y='+ _right +']').attr("colorNo") != 0)
			{
				rightColor = parseInt($('.square[point-x='+ this.x +'][point-y='+ _right +']').attr("colorNo"));
				break;
			}
			_right++;
		}
		
		//compare
		var score = 0;
		var except = new Array();
		var colorArr = new Array(upColor,downColor,leftColor,rightColor);
		
		var upLen = $.grep( colorArr, function(up){return (up == upColor);}).length;
		if ( upLen == 4 )
		{
			if( upColor != 0 )
				score = 4;
		}
		else if (upLen == 3)
		{
			if ( upColor != 0){
				score = 3;
				except.push($.inArray($.grep(colorArr, function(up){return (up != upColor);})[0],colorArr));
			}
		}
		else if (upLen == 2){
			if ( upColor != 0){
				score = 2;
				var ex_colorArr = $.grep(colorArr, function(up){return (up != upColor);});
				if (ex_colorArr[0] == ex_colorArr[1] && ex_colorArr[0] != 0) 
					score = score + 2;
				else {
					except.push($.inArray(ex_colorArr[0],colorArr));
					except.push($.inArray(ex_colorArr[1],colorArr));
				}	
			}
			else {
				except.push(0);
				except.push($.inArray($.grep(colorArr, function(up){return (up == upColor);})[1],colorArr));
				var ex_colorArr = $.grep(colorArr, function(up){return (up != upColor);});
				if( ex_colorArr[0] == ex_colorArr[1] && ex_colorArr[1] != 0){
					score = 2;
				}
				else{
					except.push($.inArray(ex_colorArr[0],colorArr));
					except.push($.inArray(ex_colorArr[1],colorArr));
				}
			}
		}
		else{
			except.push(0);
			var ex_colorArr = $.grep(colorArr, function(up){return (up != upColor);});
			var downLen = $.grep(ex_colorArr, function(down){return (down == downColor);}).length;
			if (downLen == 3){
				if ( downColor != 0 )
					score = 3;
			}
			else if ( downLen == 2){
				if ( downColor != 0 ){
					score = 2;
					except.push($.inArray($.grep(ex_colorArr, function(down){return (down != downColor);})[0], colorArr) );
				}
			}
			else{
				except.push(1);
				if( ex_colorArr[1] == ex_colorArr[2] && ex_colorArr[1] != 0){
					score = 2;
				}
				else{
					except.push(2);
					except.push(3);
				}
			}
		}

		if(score == 0)
		  	Logic.fail();
		else {
			var _4way = new Array(
				new Pointer(_up,this.y),
				new Pointer(_down,this.y),
				new Pointer(this.x,_left),
				new Pointer(this.x,_right));
			Logic.success(score,_4way,except);
		}
			
	}
};

var Pointer  = function(x,y){
	this.x = x;
	this.y = y;
};
Pointer.prototype = {
	x: function () {
		return this.x;
	},
	y: function () {
		return this.y;
	}
};
// RandomGenerator Class
var RandomGenerator = function(){
	this.target;
	this.randTree;
	this.row = 15;
	this.column = 23;
};

RandomGenerator.prototype = {
	getRandList: function(){
		var colorBox = new Array(SQUARE_COLOR.length);
		var allSquareNum = this.row * this.column;
		var colSquareNum = (SQUARE_COLOR.length - 1) * SQUARE_COUNT;
		colorBox[0] = allSquareNum - colSquareNum;
		for (var i=1; i < colorBox.length; i++) {
			colorBox[i] = SQUARE_COUNT;
		};
		var randTree = new Array(0,1,9,0,7,4,0,6,5,0,3,8,0,2,10,0);
		var list = new Array( );
		for (var x=1; x <= this.row; x++) {
			for (var y=1; y <= this.column; y++) {
				var color = 0;
				
				while(randTree.length > 0){
					var rand = parseInt(Math.random() * randTree.length);
					var temp = randTree[rand];
					if (colorBox[temp] > 0)
					{
						color = temp;	
						colorBox[temp]--;
						if (colorBox[temp] == 0)
						{
							randTree.splice(rand,1);
						}
						break;
					}
				}
				var square = new Square(x,y,color);
				list.push(square);
			};
		};
		return list;
	}
};

// Timer Class
var Timer = function(game){
	this.scroll;
	this.second;
	this.game = game;
};
Timer.prototype = {
	init: function(){
		this.scroll = $('#timerScroll');
		this.second = MAXTIME;
	},
	start: function(){
		clearInterval(timer); 
	    timer = setInterval($.proxy( this.timing, this ),1000); 
	},
	timing: function(){
		if(this.second <= 0){   
			this.scroll.width(0);	
			clearInterval(timer);   
			Logic.result();
		}   
		else{
			this.second--;
			this.scroll.width(this.second * 4);  
		}   
	},
	cut: function(){
		this.second = this.second  - 10;
	},
	reset: function(){
		this.scroll.width(480);
		this.second = MAXTIME;
		$('#score').attr("value",0);
		$('#score').text(0);
		sum = 0;
	}
};


