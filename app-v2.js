/* 介護士の求人検索（受講生用）お気に入り・印刷・戻るボタン付き
   WordPressのページに <div id="kks" data-kyujin="このページのURL" data-josei="助成検索ページのURL"></div> と、このファイルを読み込む <script> を置いて使います。
   求人データは data.enc.json（暗号化済み）から読み込みます。 */
(function(){
const ROOT=document.getElementById('kks');if(!ROOT)return;
const DATA_URL='https://ress26410r1026e.github.io/kaigo-kyujin-data/data.enc.json';
const ga=(name,params)=>{try{if(typeof window.gtag==='function')window.gtag('event',name,params||{});else (window.dataLayer=window.dataLayer||[]).push({event:name,...(params||{})})}catch(e){}};
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

// （AMD/CommonJS への書き出し部分は、ホームページ側の読み込み方式とぶつからないよう削除）

/* 共通部品（戻るボタン・お気に入り・A4に8件の印刷）
   tools/build_js.py で josei.js と app-v2.js に埋め込みます。 */
const KIT=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const FONT='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';
const css=`
.kitr .kit-nav{display:flex;flex-wrap:wrap;gap:8px;padding:12px 0;align-items:center}
.kitr .kit-nav .lb{font-size:13px;color:var(--sub);font-weight:700;margin-right:2px}
.kitr .kit-nav a{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 16px;border-radius:999px;border:2px solid var(--band);font-weight:700;font-size:15px;text-decoration:none;background:#fff;color:var(--band);line-height:1.2}
.kitr .kit-nav a[aria-current=page]{background:var(--band);color:#fff}
.kitr .kit-nav a:hover{filter:brightness(.95)}
.kitr .kit-nav a:focus-visible,.kitr .fav:focus-visible,.kitr .kit-go:focus-visible,.kit-up:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
.kitr .fav{appearance:none;display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:4px 12px;border-radius:999px;border:1.5px solid #e8553e;background:#fff;color:#e8553e;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.kitr .fav .h{font-size:18px;line-height:1}
.kitr .fav[aria-pressed=true]{background:#e8553e;color:#fff}
.kitr .kit-print{background:var(--chip);border-radius:14px;padding:14px 16px;margin:0 0 16px;display:grid;gap:10px}
.kitr .kit-print h2{font-size:17px;margin:0}
.kitr .kit-print .opts{display:flex;flex-wrap:wrap;gap:6px 18px}
.kitr .kit-print label{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer}
.kitr .kit-print input{width:20px;height:20px;accent-color:#e8553e}
.kitr .kit-print .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.kitr .kit-go{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 20px;border:0;border-radius:10px;background:#e8553e;color:#fff;cursor:pointer}
.kitr .kit-print small{color:var(--sub);font-size:13px}
.kitr .kit-src{display:grid;gap:8px;width:100%}
.kitr .kit-qr{display:flex;gap:10px;align-items:center}
.kitr .kit-qr img{width:76px;height:76px;flex:none;image-rendering:pixelated;border:1px solid #eee;border-radius:4px;background:#fff}
.kitr .kit-qr a{color:#e8553e;font-weight:700;font-size:14px}
.kitr .kit-url{display:block;font-size:12px;color:var(--sub);word-break:break-all;line-height:1.4;margin-top:2px}
.kitr .kit-ai{font-size:12px!important;opacity:.85;margin:8px 0 0!important;line-height:1.5}
.kitr .kit-dl{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 20px;border:2px solid #e8553e;border-radius:10px;background:#fff;color:#e8553e;cursor:pointer}
.kitr .kit-dl:focus-visible{outline:3px solid #e8553e;outline-offset:2px}
.kitpv .bar .dl{background:#fff;color:#c0392b;border-color:#fff}
.kitpv .bar .dl:disabled{opacity:.6;cursor:default}
.kitpv .prog{font-size:14px;font-weight:700;color:#fff}
.kit-up{position:fixed;right:14px;bottom:14px;z-index:9000;min-height:48px;padding:10px 18px;border-radius:999px;border:0;background:#8c6d2c;color:#fff;font:700 15px/1.2 ${FONT};box-shadow:0 4px 16px rgb(0 0 0/.25);cursor:pointer}
.kit-up[hidden]{display:none}
.kitpv{position:fixed;inset:0;z-index:99999;background:#f3efe6;overflow:auto;font-family:${FONT};color:#22182a;color-scheme:light}
.kitpv *{box-sizing:border-box}
.kitpv .bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:10px 16px;background:#8c6d2c;color:#fff}
.kitpv .bar button{min-height:46px;padding:8px 18px;border-radius:999px;font:inherit;font-weight:700;font-size:16px;cursor:pointer;border:2px solid #fff}
.kitpv .bar .back{background:#fff;color:#8c6d2c}
.kitpv .bar .go{background:#e8553e;color:#fff;border-color:#e8553e}
.kitpv .bar .go:disabled{opacity:.5;cursor:default}
.kitpv .bar .cnt{font-weight:700;font-size:15px}
.kitpv .bar p{margin:0;font-size:13px;flex-basis:100%;color:#fdf6e6}
.kitpv .pages{padding:16px;display:grid;justify-content:center;gap:16px}
.kitpv .none{background:#fff;border-radius:12px;padding:24px;font-size:16px;max-width:560px}
.kitpv .pp{width:194mm;height:281mm;background:#fff;box-shadow:0 2px 10px rgb(0 0 0/.2);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,minmax(0,1fr)) 5mm;gap:2mm;overflow:hidden}
.kitpv .pp.p4{grid-template-rows:repeat(2,minmax(0,1fr)) 5mm}
.kitpv .cell{border:.35mm solid #8a7d92;border-radius:2mm;padding:2.2mm 2.8mm;overflow:hidden;font-size:12pt;line-height:1.32;display:flex;flex-direction:column;gap:.6mm;position:relative;word-break:break-word}
.kitpv .cell.blank{border:.3mm dashed #ddd}
.kitpv .cell .cb{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:.6mm;position:relative}
.kitpv .cell .cb.cut::after{content:"…続きは掲載元で確認";position:absolute;right:0;bottom:0;background:#fff;padding:0 1mm;font-size:7pt;color:#8a5a00}
.kitpv .cell .tg{display:flex;flex-wrap:wrap;gap:1mm;font-size:.78em}
.kitpv .cell .tg span{border:.25mm solid #8a7d92;border-radius:1mm;padding:0 1.2mm;white-space:nowrap}
.kitpv .cell .tg .k{background:#fff0e3;border-color:#b4560f;color:#b4560f;font-weight:700}
.kitpv .cell .tg .s{background:#e1f4f6;border-color:#0d6e78;color:#0d6e78;font-weight:700}
.kitpv .cell .t{font-weight:700;font-size:1.04em;line-height:1.25}
.kitpv .cell .o{font-size:.82em;color:#5f5468}
.kitpv .cell .hl{font-weight:700;background:#fdeae6;border-radius:1mm;padding:.3mm 1.2mm}
.kitpv .cell .r{font-size:.9em}
.kitpv .cell .r b{color:#8c6d2c;margin-right:1mm}
.kitpv .cell .qq{display:inline-block;font-weight:700;border:.3mm solid;border-radius:3mm;padding:0 1.5mm;margin:0 .8mm .4mm 0;line-height:1.3}
.kitpv .cell .qq.c1{background:#ffe9d6;border-color:#e08a45;color:#8a3d0c}
.kitpv .cell .qq.c2{background:#e2efff;border-color:#5b8fd0;color:#1f4f8a}
.kitpv .cell .qq.c3{background:#dcf3ef;border-color:#3ea592;color:#11604f}
.kitpv .cell .qq.c4{background:#efedf2;border-color:#9a93a3;color:#4a4352}
.kitpv .cell .u{flex:none;font-size:6.5pt;line-height:1.3;color:#5f5468;word-break:break-all;padding-top:.8mm;border-top:.25mm dashed #ccc}
.kitpv .cell .kq{display:flex;gap:2mm;align-items:flex-end;justify-content:space-between}
.kitpv .cell .kq+.kq{margin-top:1mm}
.kitpv .cell .kq span{flex:1;min-width:0;word-break:break-all}
.kitpv .cell img.q{width:17mm;height:17mm;flex:none;image-rendering:pixelated}
.kitpv .cell .qrow{display:flex;gap:4mm;margin-top:1mm}.kitpv .cell .qrow span{display:flex;flex-direction:column;align-items:center;font-size:8pt;color:#333}
.kitpv .pf{grid-column:1/-1;font-size:8pt;color:#5f5468;display:flex;justify-content:space-between;align-items:center}
@media print{
 html,body{background:#fff!important}
 body.kit-printing>*:not(.kitpv){display:none!important}
 .kitpv{position:static;overflow:visible;background:#fff;inset:auto}
 .kitpv .bar,.kit-up{display:none!important}
 .kitpv .pages{padding:0;display:block;zoom:1!important}
 .kitpv .pp{box-shadow:none;break-after:page;page-break-after:always;margin:0}
 .kitpv .pp:last-child{break-after:auto;page-break-after:auto}
 .kitpv *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
let styled=false;
function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}

/* 戻るボタン（研修サイトのトップ／求人検索のトップ／助成検索のトップ） */
function links(root){
  const d=root.dataset;
  const G='https://ress26410r1026e.github.io/kaigo-kyujin-data/';
  return [
    ['top','ホームページ（研修）',d.top||'https://link-style.net/kaigokensyu/'],
    ['kenshu','資格研修の検索',d.kenshu||G+'kenshu.html'],
    ['josei','資格取得助成の検索',d.josei||G+'josei.html'],
    ['kyujin','求人の検索',d.kyujin||G+'kyujin.html']];
}
function nav(root,here){
  return `<nav class="kit-nav" aria-label="ページの移動"><span class="lb">移動：</span>${links(root).map(([k,t,u])=>k===here
    ?`<a href="#" data-kit-top aria-current="page">↑ ${esc(t)}（このページの先頭へ）</a>`
    :`<a href="${esc(u)}">${k==='top'?'🏠':'→'} ${esc(t)}</a>`).join('')}</nav>`;
}
function wire(root,onTop){
  root.addEventListener('click',e=>{const a=e.target.closest('[data-kit-top]');if(!a)return;e.preventDefault();onTop&&onTop();root.scrollIntoView({behavior:'smooth',block:'start'})});
  if(document.querySelector('.kit-up'))return;
  const b=document.createElement('button');b.type='button';b.className='kit-up';b.hidden=true;b.textContent='↑ 検索のトップへ';
  b.addEventListener('click',()=>root.scrollIntoView({behavior:'smooth',block:'start'}));
  document.body.appendChild(b);
  const upd=()=>{b.hidden=!(window.scrollY>700)||!!document.querySelector('.kitpv')};
  window.addEventListener('scroll',upd,{passive:true});upd();
}

/* お気に入り（この端末のブラウザに保存） */
function favs(key){
  let s=new Set();try{s=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch(e){}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify([...s]))}catch(e){}};
  return{has:id=>s.has(id),toggle:id=>{s.has(id)?s.delete(id):s.add(id);save();return s.has(id)}};
}
const favBtn=(id,on)=>`<button type="button" class="fav" data-fav="${esc(id)}" aria-pressed="${on}"><span class="h" aria-hidden="true">${on?'♥':'♡'}</span><span class="w">${on?'お気に入り済み':'お気に入り'}</span></button>`;
function setFav(b,on){b.setAttribute('aria-pressed',on);b.querySelector('.h').textContent=on?'♥':'♡';b.querySelector('.w').textContent=on?'お気に入り済み':'お気に入り'}

/* 印刷パネル */
const printPanel=(per)=>{per=per===4?4:8;const nm='kitpm'+(window.__kitpm=(window.__kitpm||0)+1);return `<section class="kit-print" aria-label="印刷・PDF">
<h2>印刷・PDFにする（A4の1枚に${per}件）</h2>
<div class="opts" role="radiogroup" aria-label="印刷するもの">
<label><input type="radio" name="${nm}" value="all"> すべて（<b data-kc="all">0</b>件）</label>
<label><input type="radio" name="${nm}" value="fav"> お気に入りのみ ♥（<b data-kc="fav">0</b>件）</label>
<label><input type="radio" name="${nm}" value="shown" checked> いま条件で表示しているもの（<b data-kc="shown">0</b>件）</label>
</div>
<div class="row"><button type="button" class="kit-go">🖨 印刷画面をひらく</button><button type="button" class="kit-dl">⬇ PDFでダウンロード</button><small>「PDFでダウンロード」は、A4に${per}件ずつ並べたPDFファイルをそのまま保存します（少し時間がかかります）。</small></div>
</section>`};
function panelCounts(root,c){for(const k in c){const el=root.querySelector(`[data-kc="${k}"]`);if(el)el.textContent=c[k]}}

/* A4に8件の印刷画面 */
let pageStyle=null,openState=false;
function fit(cell){const cb=cell.querySelector('.cb')||cell;const u=cb.querySelector(':scope>.u');if(u&&cb!==cell)cell.appendChild(u);
  let s=12;cb.style.fontSize=s+'pt';while(cb.scrollHeight>cb.clientHeight+1&&s>6.5){s-=.5;cb.style.fontSize=s+'pt'}if(cb.scrollHeight>cb.clientHeight+1)cb.classList.add('cut')}
function closeUI(){const pv=document.querySelector('.kitpv');if(pv)pv.remove();if(pageStyle){pageStyle.remove();pageStyle=null}document.body.classList.remove('kit-printing');document.documentElement.style.overflow='';openState=false;window.dispatchEvent(new Event('scroll'))}
window.addEventListener('popstate',()=>{if(openState)closeUI()});
function openPrint(o){
  style();closeUI();
  const per=o.per===4?4:8,n=o.items.length,pages=Math.ceil(n/per);
  const d=new Date(),ds=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`,ymd=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  let h=`<div class="bar"><button class="back" type="button">← 一覧に戻る</button><button class="go" type="button"${n?'':' disabled'}>🖨 印刷する</button><button class="dl" type="button"${n?'':' disabled'}>⬇ PDFでダウンロード</button><span class="prog" aria-live="polite"></span><span class="cnt">${esc(o.label)}：${n}件（A4 ${pages}枚）</span><p>「PDFでダウンロード」はPDFファイルをそのまま保存します。印刷画面から「PDFに保存」を選んでも作れます。文字は12ptを基本に、入りきらない枠だけ小さくしています。</p></div><div class="pages">`;
  if(!n)h+=`<p class="none">印刷するものがありません。${o.label.includes('お気に入り')?'一覧の「♡ お気に入り」を押して選んでから、もう一度ひらいてください。':'条件を変えてから、もう一度ひらいてください。'}</p>`;
  for(let p=0;p<pages;p++){
    h+=`<section class="pp${per===4?' p4':''}">`;
    for(let i=0;i<per;i++){const it=o.items[p*per+i];h+=it?`<article class="cell"><div class="cb">${o.cell(it)}</div></article>`:'<div class="cell blank"></div>'}
    h+=`<div class="pf"><span>${esc(o.title)}　印刷日：${ds}${o.note?'　'+esc(o.note):''}</span><span>${p+1} / ${pages}</span></div></section>`;
  }
  h+='</div>';
  const pv=document.createElement('div');pv.className='kitpv';pv.setAttribute('role','dialog');pv.setAttribute('aria-modal','true');pv.setAttribute('aria-label','印刷の確認');pv.innerHTML=h;
  document.body.appendChild(pv);document.body.classList.add('kit-printing');document.documentElement.style.overflow='hidden';
  pageStyle=document.createElement('style');pageStyle.textContent='@page{size:A4 portrait;margin:8mm}';document.head.appendChild(pageStyle);
  pv.querySelectorAll('.cell:not(.blank)').forEach(fit);
  const pg=pv.querySelector('.pages'),pp=pv.querySelector('.pp');
  if(pp){const z=Math.min(1,(pv.clientWidth-32)/pp.offsetWidth);if(z<1)pg.style.zoom=z}
  try{history.pushState({kitpv:1},'')}catch(e){}
  openState=true;window.dispatchEvent(new Event('scroll'));
  const back=()=>{if(history.state&&history.state.kitpv)history.back();else closeUI()};
  pv.querySelector('.back').addEventListener('click',back);
  pv.addEventListener('keydown',e=>{if(e.key==='Escape')back()});
  pv.querySelector('.go').addEventListener('click',()=>{const t=document.title;document.title=o.file+'_'+ymd;const r=()=>{document.title=t;window.removeEventListener('afterprint',r)};window.addEventListener('afterprint',r);window.print();setTimeout(r,3000)});
  const dlb=pv.querySelector('.dl');
  dlb.addEventListener('click',()=>downloadPdf(pv,o,ymd));
  pv.querySelector('.back').focus();
  if(o.dl&&n)downloadPdf(pv,o,ymd);
}
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
function loadScript(u){return new Promise((ok,ng)=>{if(document.querySelector(`script[src="${u}"]`)){ok();return}const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>ng(new Error('load'));document.head.appendChild(s)})}
let busy=false;
async function downloadPdf(pv,o,ymd){
  if(busy)return;busy=true;
  const prog=pv.querySelector('.prog'),dlb=pv.querySelector('.dl'),pg=pv.querySelector('.pages');
  dlb.disabled=true;prog.textContent='PDFを作っています…';
  const z=pg.style.zoom;
  try{
    for(const u of LIBS)await loadScript(u);
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    pg.style.zoom='';
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});
    pdf.setProperties({title:o.title,subject:o.label});
    const pages=[...pv.querySelectorAll('.pp')];
    for(let i=0;i<pages.length;i++){
      prog.textContent=`PDFを作っています…（${i+1} / ${pages.length} 枚目）`;
      const c=await window.html2canvas(pages[i],{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false});
      if(i)pdf.addPage();
      pdf.addImage(c.toDataURL('image/jpeg',0.85),'JPEG',8,8,194,281);
    }
    pdf.save(`${o.file}_${ymd}.pdf`);
    prog.textContent='✓ PDFを保存しました';
  }catch(e){prog.textContent='PDFを作れませんでした。「印刷する」から「PDFに保存」を選んでください。'}
  finally{pg.style.zoom=z;dlb.disabled=false;busy=false}
}
/* QRコード（掲載元のURL） */
const qrCache={};
function qrSrc(u){
  if(qrCache[u])return qrCache[u];
  let s=u;try{s=encodeURI(decodeURI(u))}catch(e){}
  try{const q=qrcode(0,'M');q.addData(s);q.make();return qrCache[u]=q.createDataURL(4,2)}catch(e){return ''}
}
const qrImg=(u,cls)=>{const d=qrSrc(u);return d?`<img class="${cls||''}" src="${d}" alt="掲載元のQRコード" width="76" height="76">`:''};
function srcBox(list){return `<div class="kit-src">${list.map(l=>`<div class="kit-qr">${qrImg(l.u)}<div><a href="${esc(l.u)}" target="_blank" rel="noopener">掲載元を見る（${esc(l.label?l.label+'：':'')}${esc(l.src||'')}）</a><span class="kit-url">${esc(l.u)}</span></div></div>`).join('')}</div>`}
function cellSrc(list,pre){return `<div class="u">${pre?`<div>${pre}</div>`:''}${list.map(l=>`<div class="kq"><span>${esc(l.label?l.label+'：':'')}${esc(l.src||'')}<br>${esc(l.u)}</span>${qrImg(l.u,'q')}</div>`).join('')}</div>`}
/* 印刷の枠の下に、QRコードを横に並べる（l＝[名前,URL]の一覧、t＝その上の文字） */
function cellQrs(l,t){return `<div class="u"><div>${t}</div><div class="qrow">${l.map(([n,u])=>`<span>${qrImg(u,'q')}${esc(n)}</span>`).join('')}</div></div>`}
const ai='<p class="kit-ai">※ この検索の情報は、AIを使って公開されている資料から集めて整理しています。内容は必ず掲載元で確かめてください。</p>';
function addAi(root){const h=root.querySelector('header .wrap');if(h&&!h.querySelector('.kit-ai'))h.insertAdjacentHTML('beforeend',ai)}
return{srcBox,cellSrc,cellQrs,addAi,esc,style,nav,wire,favs,favBtn,setFav,printPanel,panelCounts,openPrint};
})();

if(!document.getElementById('kks-font')){const l=document.createElement('link');l.id='kks-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap';document.head.appendChild(l)}
const st=document.createElement('style');st.textContent="#kks{color-scheme:light;\n--bg:#ffffff;--ink:#22182a;--sub:#5f5468;\n--line:#e6e0ea;--card:#ffffff;--band:#5b2650;\n--coral:#e8553e;--coralbg:#fdeae6;--chip:#f4f0f6;\n--ok:#0f7b5a;--okbg:#e3f5ee;--warn:#8a5a00;--warnbg:#fff3d6;\n--kou:#b4560f;--koubg:#fff0e3;--sho:#0d6e78;--shobg:#e1f4f6}#kks *,#kks{box-sizing:border-box;min-width:0}#kks{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 \"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;overflow-x:clip}#kks a{color:inherit}#kks .wrap{max-width:1240px;margin:0 auto;padding:0 max(4vw,14px)}#kks header{background:var(--band);color:#fff;padding:clamp(22px,4vw,44px) 0 34px}#kks header h1{font-size:clamp(24px,4.4vw,40px);line-height:1.15;margin:0 0 8px;font-weight:900;text-wrap:balance}#kks header p{margin:0;max-width:64em;color:#f0dcec;font-size:15px}#kks .shelf{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:-20px 0 0;position:relative;box-shadow:0 6px 24px rgb(40 10 40/.12)}#kks .shelf h2{font-size:18px;margin:0 0 4px}#kks .shelf .hint{font-size:14px;color:var(--sub);margin:0 0 10px}#kks .grp{display:grid;grid-template-columns:7.5em 1fr;gap:6px 10px;align-items:start;margin:0 0 10px}#kks .grp>span{font-weight:700;font-size:14px;color:var(--sub);padding-top:11px}#kks .chips{display:flex;flex-wrap:wrap;gap:8px}#kks .chip{appearance:none;border:1.5px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}#kks .chip small{font-size:12px;color:var(--sub)}#kks .chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}#kks .chip[aria-pressed=true] small{color:inherit;opacity:.8}#kks .chip.q[aria-pressed=true]{background:var(--coral);border-color:var(--coral);color:#fff}#kks .chip:focus-visible,#kks input:focus-visible,#kks summary:focus-visible,#kks .reset:focus-visible{outline:3px solid var(--coral);outline-offset:2px}#kks .filters{display:grid;gap:10px;margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)}#kks input[type=search]{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);width:100%}#kks label.ck{display:inline-flex;gap:8px;align-items:center;min-height:44px;font-size:15px;cursor:pointer;margin-right:14px}#kks label.ck input{width:20px;height:20px;accent-color:var(--coral)}#kks .sum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;margin:22px 0 10px}#kks .sum b{font-size:28px}#kks .sum .what{color:var(--sub);font-size:14px}#kks .reset{background:none;border:0;color:var(--coral);font:inherit;font-weight:700;min-height:44px;cursor:pointer;text-decoration:underline}#kks .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:14px}#kks .job{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px}#kks .tags{display:flex;flex-wrap:wrap;gap:6px}#kks .tg{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--chip);white-space:nowrap}#kks .hint{font-size:14px;color:var(--sub);padding-top:11px}#kks .morebox{text-align:center;margin:20px 0}#kks #more{appearance:none;border:2px solid var(--coral);background:transparent;color:var(--coral);border-radius:12px;padding:12px 28px;min-height:48px;font:inherit;font-weight:700;cursor:pointer}#kks .recmark{display:flex;align-items:center}#kks .recmark svg{flex:none;position:relative;z-index:1}#kks .recmark span{background:#d9472f;color:#fff;font-weight:700;font-size:15px;line-height:1.3;letter-spacing:.06em;padding:4px 16px 4px 20px;margin:-5px 0 0 -14px;border-radius:0 999px 999px 0}#kks .tg.k{background:var(--koubg);color:var(--kou);font-weight:700}#kks .tg.s{background:var(--shobg);color:var(--sho);font-weight:700}#kks .job h3{margin:0;font-size:18px;line-height:1.35}#kks .org{color:var(--sub);font-size:14px;margin:-4px 0 0}#kks .qual{border-radius:10px;padding:8px 12px;font-weight:700;font-size:15px}#kks .qual small{display:block;font-weight:400;font-size:13px;margin-top:2px}#kks .q-ok{background:var(--okbg);color:var(--ok)}#kks .q-need{background:var(--coralbg);color:var(--coral)}#kks .q-unk{background:var(--warnbg);color:var(--warn)}#kks dl{margin:0;display:grid;grid-template-columns:4.5em 1fr;gap:4px 10px;font-size:15px}#kks dt{color:var(--sub)}#kks dd{margin:0}#kks .pay{font-weight:700}#kks .foot{margin-top:auto;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between}#kks .foot a{color:var(--coral);font-weight:700;min-height:32px;display:inline-flex;align-items:center}#kks .old{color:var(--warn)}#kks .empty{padding:40px 16px;text-align:center;color:var(--sub);border:2px dashed var(--line);border-radius:14px}#kks details.info{background:var(--chip);border-radius:14px;padding:4px 16px;margin:18px 0}#kks details.info summary{font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer}#kks details.info table{border-collapse:collapse;width:100%;font-size:14px;margin:0 0 12px}#kks details.info th,#kks details.info td{text-align:left;border-bottom:1px solid var(--line);padding:8px 6px;vertical-align:top}#kks .note{font-size:13px;color:var(--sub);margin:28px 0 40px;line-height:1.7}@media(max-width:600px){#kks .grp{grid-template-columns:1fr}#kks .grp>span{padding-top:0}#kks table{font-size:13px}#kks .stack thead{display:none}#kks .stack tr{display:grid;padding-block:10px}#kks .stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:7em;text-align:start}#kks .stack td::before{content:attr(data-l);float:inline-start;width:6.5em;margin-inline-start:-7em;font-weight:700}}#kks .job{animation:in .25s ease-out both}@keyframes in{from{opacity:0;transform:translateY(4px)}}#kks [hidden]{display:none!important}#kks #gate{min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--band)}#kks .gbox{background:var(--card);color:var(--ink);border-radius:16px;padding:28px 22px;width:min(100%,420px);display:grid;gap:10px;box-shadow:0 10px 40px rgb(0 0 0/.25)}#kks .gbox h1{margin:0;font-size:26px;line-height:1.2}#kks .gbox p{margin:0;font-size:15px}#kks .gbox label{font-weight:700;font-size:14px}#kks .gbox input{font:inherit;font-size:18px;min-height:48px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink)}#kks .gbox button{font:inherit;font-weight:700;font-size:17px;min-height:48px;border:0;border-radius:10px;background:var(--coral);color:#fff;cursor:pointer}#kks .gbox button:disabled{opacity:.6}#kks #gmsg{color:var(--coral);font-weight:700;min-height:1.4em}#kks .gsmall{font-size:13px!important;color:var(--sub)}#kks{font-family:\"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Noto Sans JP\",sans-serif;line-height:1.6}#kks h1,#kks h2,#kks h3{border:0;padding:0;background:none}#kks button{text-transform:none;letter-spacing:normal}#kks #gate{min-height:70vh;border-radius:16px}";document.head.appendChild(st);KIT.style();ROOT.classList.add('kitr');
ROOT.innerHTML="<div id=\"gate\"><form id=\"gform\" class=\"gbox\" autocomplete=\"off\">\n<h1>介護士の求人検索</h1>\n<p>研修受講生の方専用のページです。お知らせしたパスワードを入れてください。</p>\n<label for=\"gpw\">パスワード</label>\n<input id=\"gpw\" type=\"password\" required autocomplete=\"current-password\">\n<button type=\"submit\" id=\"gbtn\">ひらく</button>\n<p id=\"gmsg\" role=\"alert\"></p>\n<p class=\"gsmall\">このページでは、パスワードで開いた回数と求人の閲覧・クリック数を、個人を特定しない形で集計しています。</p>\n</form></div>\n<div id=\"app\" hidden>\n<header><div class=\"wrap\">\n<h1>介護士の求人検索（高齢者・障害者）</h1>\n<p>兵庫県内の介護の求人を集めた試作版です。<span id=\"areas\"></span>持っている資格の札を押すと、その資格で応募できる求人だけが残ります。<span id=\"upd\"></span></p>\n</div></header>\n\n<div class=\"wrap\">\n<section class=\"shelf\" aria-label=\"資格と絞り込み\">\n<h2>持っている資格を選ぶ（いくつでも）</h2>\n<p class=\"hint\">何も選ばなければ、すべての求人を表示します。上位の資格を選ぶと、下位の資格で応募できる求人も表示されます（例：介護福祉士 → 実務者研修・初任者研修の求人も対象）。</p>\n<div class=\"grp\"><span>はじめの一歩</span><div class=\"chips\" id=\"q1\"></div></div>\n<div class=\"grp\"><span>介護の資格</span><div class=\"chips\" id=\"q2\"></div></div>\n<div class=\"grp\"><span>障害福祉の研修</span><div class=\"chips\" id=\"q3\"></div></div>\n<div class=\"filters\">\n<div class=\"grp\"><span>分野</span><div class=\"chips\" id=\"fields\"></div></div>\n<div class=\"grp\"><span>地域</span><div class=\"chips\" id=\"regs\"></div></div>\n<div class=\"grp\"><span>市町</span><div class=\"chips\" id=\"cities\"></div></div>\n<div class=\"grp\"><span>仕事の種類</span><div class=\"chips\" id=\"types\"></div></div>\n<div class=\"grp\"><span>雇用形態</span><div class=\"chips\" id=\"emps\"></div></div>\n<div class=\"grp\"><span>そのほか</span><div>\n<label class=\"ck\"><input type=\"checkbox\" id=\"unk\" checked> 資格要件がはっきりしない求人も表示</label>\n<label class=\"ck\"><input type=\"checkbox\" id=\"fresh\"> 更新日が新しい求人だけ</label>\n</div></div>\n<div class=\"grp\"><span>キーワード</span><input type=\"search\" id=\"kw\" placeholder=\"例：夜勤なし、週1日、武庫之荘\" aria-label=\"キーワード\"></div>\n</div>\n</section>\n\n<details class=\"info\">\n<summary>資格の選択肢について</summary>\n<table class=\"stack\"><thead><tr><th>資格</th><th>この検索での扱い</th></tr></thead><tbody>\n<tr><td>介護に関する入門的研修</td><td>介護保険の上では無資格と同じ扱いです。「資格なしOK」の求人が表示されます。兵庫県が毎年実施しており、修了後は介護助手（ひょうごケア・アシスタントなど）として働く入口になります。</td></tr>\n<tr><td>緩和型ヘルパー（市の研修）</td><td>要支援の方などのお宅で家事援助だけを行う仕事の研修です。市ごとに名前が違います。尼崎市「生活支援サポーター養成研修」、伊丹市「基準緩和型サービス従事者研修」、西宮市「介護予防・生活支援員養成研修」、川西市「生活支援サポーター養成研修」、宝塚市「市認定生活支援ヘルパー養成研修」、芦屋市「生活支援型訪問サービス従事者研修」。原則として修了した市の事業所で働きます。</td></tr>\n<tr><td>生活援助従事者研修</td><td>訪問介護の生活援助だけに従事するための国の研修です。今回の検索では、この研修を条件にした求人は見つかりませんでした。</td></tr>\n<tr><td>重度訪問介護・同行援護・行動援護・喀痰吸引等研修</td><td>障害福祉サービスなどで必要になる研修です。今回見つかったのは、重度訪問介護と同行援護を条件にした求人です。行動援護と喀痰吸引等研修を条件にした求人は、今回は見つかりませんでした。</td></tr>\n</tbody></table>\n</details>\n\n<div class=\"sum\"><div><b id=\"cnt\">0</b> 件 <span class=\"what\" id=\"what\"></span></div><button class=\"reset\" id=\"reset\" type=\"button\">条件をすべて解除</button></div>\n<div class=\"grid\" id=\"list\"></div>\n\n<p class=\"note\">【この試作について】求人サイト、法人や社会福祉協議会のホームページ、ハローワークの公開情報で検索して集めた求人です。給与や条件は掲載元の表示を要約したもので、すでに募集が終わっている場合があります。応募の前に必ず「掲載元を見る」から最新の内容を確かめてください。「更新日が古い・不明」の求人は特に確認が必要です。掲載元の確認は、尼崎市・伊丹市・西宮市・川西市・宝塚市・芦屋市は2週間に1回、そのほかの地域は4週間に1回が目安です。</p>\n</div>\n</div>";
const document_=document;
ROOT.insertAdjacentHTML('afterbegin','<div class="wrap">'+KIT.nav(ROOT,'kyujin')+'</div>');
ROOT.querySelector('#fresh').closest('label').insertAdjacentHTML('afterend','<label class="ck"><input type="checkbox" id="favonly"> お気に入り ♥ だけ表示</label>');
ROOT.querySelector('#list').insertAdjacentHTML('beforebegin',KIT.printPanel(''));
ROOT.querySelector('#app .note').insertAdjacentHTML('afterend',KIT.nav(ROOT,'kyujin'));
ROOT.insertAdjacentHTML('beforeend','<style>#kks .foot{align-items:center}#kks .gbox{margin:0 auto}</style>');
KIT.wire(ROOT,()=>{});
KIT.addAi(ROOT);
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

const __start=(J)=>{
// 優先順位（管理画面で設定。1が一番上、なしは0）
const prOf=j=>{const n=Math.floor(Number(j.pr));return n>0?n:0};
const REC='<div class="recmark"><svg viewBox="0 0 40 44" width="34" height="37" aria-hidden="true"><path fill="#5b2650" d="M12 25 7 41l6.500-2.500L17 43.500 21 29zM28 25l5 16-6.500-2.500L23 43.500 19 29z"/><path fill="#d9472f" d="M20.0 3.5Q24.8 -1.0 26.8 5.3Q33.2 3.8 31.7 10.2Q38.0 12.2 33.5 17.0Q38.0 21.8 31.7 23.7Q33.2 30.2 26.8 28.7Q24.8 35.0 20.0 30.5Q15.2 35.0 13.3 28.7Q6.8 30.2 8.3 23.8Q2.0 21.8 6.5 17.0Q2.0 12.2 8.3 10.2Q6.8 3.8 13.2 5.3Q15.2 -1.0 20.0 3.5Z"/><circle cx="20" cy="17" r="11" fill="#fff"/><path fill="#d9472f" d="M20.0 9.4L21.9 14.3L27.2 14.7L23.1 18.0L24.5 23.1L20.0 20.3L15.5 23.1L16.9 18.0L12.8 14.7L18.1 14.3Z"/></svg><span>おすすめ</span></div>';
const byPr=(a,b)=>(prOf(a)||1e9)-(prOf(b)||1e9);
J.sort(byPr);
if(J.some(prOf)){const n=[...ROOT.querySelectorAll('.note')].find(e=>e.textContent.startsWith('【この試作'));if(n)n.textContent+='「おすすめ」の印が付いた求人は、当社独自の判断により上位に表示しています。'}
const hid=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'k'+(h>>>0).toString(36)};
J.forEach(j=>{j._id=hid([j.n,j.o,j.u].join('|'))});
const fv=KIT.favs('kks-fav');let shown=[];
const QL={none:'資格なしOK',intro:'入門的研修',kanwa:'緩和型ヘルパー（市の研修）',seikatsu:'生活援助従事者研修',sho:'初任者研修',jitsu:'実務者研修',kaifuku:'介護福祉士',judo:'重度訪問介護従業者',dokou:'同行援護従業者',kodo:'行動援護従業者',kakutan:'喀痰吸引等研修',nurse:'看護師',kiso:'介護職員基礎研修'};
const G1=['none','intro'],G2=['kanwa','seikatsu','sho','jitsu','kaifuku'],G3=['judo','dokou','kodo','kakutan'];
const IMP={kaifuku:['jitsu','sho','seikatsu','kiso'],jitsu:['sho','seikatsu','kiso'],sho:['seikatsu']};
const TT={kr:'施設・通所の介護',ks:'障害福祉',hv:'訪問介護',ca:'介護助手・周辺業務',kj:'家事援助のみ'};
const fieldOf=j=>j.g||(j.t==='ks'?'s':'k');
const FL={k:'高齢者',s:'障害者'};
const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const REGS={'阪神':'尼崎市 西宮市 芦屋市 伊丹市 宝塚市 川西市 三田市 猪名川町','神戸':'神戸市東灘区 神戸市灘区 神戸市中央区 神戸市兵庫区 神戸市長田区 神戸市須磨区 神戸市垂水区 神戸市北区 神戸市西区','東播磨':'明石市 加古川市 高砂市 稲美町 播磨町','北播磨':'西脇市 三木市 小野市 加西市 加東市 多可町','中播磨':'姫路市 市川町 福崎町 神河町','西播磨':'相生市 たつの市 赤穂市 宍粟市 太子町 上郡町 佐用町','但馬':'豊岡市 養父市 朝来市 香美町 新温泉町','丹波':'丹波篠山市 丹波市','淡路':'洲本市 南あわじ市 淡路市'};
for(const k in REGS)REGS[k]=REGS[k].split(' ');
const regOf=c=>Object.keys(REGS).find(k=>REGS[k].includes(c))||(/^神戸市/.test(c)?'神戸':'その他');
const cityN={},regN={};J.forEach(j=>{cityN[j.c]=(cityN[j.c]||0)+1;const r=regOf(j.c);regN[r]=(regN[r]||0)+1});
const REGL=[...Object.keys(REGS),'その他'].filter(r=>regN[r]);
const citiesOf=r=>[...(REGS[r]||[]).filter(c=>cityN[c]),...Object.keys(cityN).filter(c=>regOf(c)===r&&!(REGS[r]||[]).includes(c))];
let lim=30,keep=false,regKey=null;
const st={q:new Set(),fields:new Set(),regs:new Set(),cities:new Set(),types:new Set(),emps:new Set()};
const empOf=j=>{const r=[];if(/正社員/.test(j.e))r.push('正社員');if(/パート/.test(j.e))r.push('パート');if(/派遣/.test(j.e))r.push('派遣');if(!r.length)r.push('その他');return r};
function heldSet(){if(!st.q.size)return null;const h=new Set(['none']);for(const q of st.q){h.add(q);(IMP[q]||[]).forEach(x=>h.add(x))}return h}
const canApply=(j,h)=>j.q.some(x=>h.has(x));
function countFor(code){const h=new Set(['none',code,...(IMP[code]||[])]);return J.filter(j=>!j.q.includes('unk')&&canApply(j,h)).length}

function chips(box,items,set,label,cls,extra){
  const el=$(box);
  el.innerHTML=items.map(v=>`<button type="button" class="chip ${cls||''}" aria-pressed="false" data-v="${esc(v)}">${esc(label(v))}${extra?`<small>${esc(extra(v))}</small>`:''}</button>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v;
    if(set.has(v)){set.delete(v);b.setAttribute('aria-pressed','false')}else{set.add(v);b.setAttribute('aria-pressed','true')}render()});
}
const qlabel=v=>v==='none'?'資格なし':QL[v];
const qcount=v=>(v==='none'||v==='intro')?countFor('none')+'件':countFor(v)+'件';
chips('#q1',G1,st.q,qlabel,'q',qcount);
chips('#q2',G2,st.q,qlabel,'q',qcount);
chips('#q3',G3,st.q,qlabel,'q',qcount);
chips('#fields',['k','s'],st.fields,v=>FL[v]);
$('#areas').textContent=REGL.length?'いま載せている地域：'+REGL.join('・')+'。':'';
chips('#regs',REGL,st.regs,v=>v,'',v=>regN[v]+'件');
chips('#cities',[],st.cities,v=>v);
// 市町の札は、選んだ地域の分だけ出す（全部で10か所以下なら最初から出す）
function drawCities(){
  const key=[...st.regs].join();if(key===regKey)return;regKey=key;
  const list=st.regs.size?REGL.filter(r=>st.regs.has(r)).flatMap(citiesOf):Object.keys(cityN).length<=10?REGL.flatMap(citiesOf):[];
  for(const c of [...st.cities])if(!list.includes(c))st.cities.delete(c);
  $('#cities').innerHTML=list.length?list.map(c=>`<button type="button" class="chip" aria-pressed="${st.cities.has(c)}" data-v="${esc(c)}">${esc(c)}<small>${cityN[c]}件</small></button>`).join(''):'<span class="hint">上の「地域」を選ぶと、市町を選べます。</span>';
}
// 地域だけ選べばその地域全部、市町も選べばその地域は選んだ市町だけ
function areaOk(c){
  if(st.cities.has(c))return true;
  if(!st.regs.size)return !st.cities.size;
  const r=regOf(c);return st.regs.has(r)&&![...st.cities].some(x=>regOf(x)===r);
}
$('#list').insertAdjacentHTML('afterend','<div class="morebox" hidden><button type="button" id="more"></button></div>');
$('#more').addEventListener('click',()=>{const n=lim;lim+=30;keep=true;render();$('#list').children[n]?.querySelector('a,button')?.focus({preventScroll:true})});
const jd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?`${+m[1]}年${+m[2]}月${+m[3]}日`:''};
const chkTxt=j=>jd(j.chk)&&!/^確認日/.test(j.up||'')?'／掲載元の確認日：'+jd(j.chk):'';
chips('#types',Object.keys(TT),st.types,v=>TT[v]);
chips('#emps',['正社員','パート','派遣','その他'],st.emps,v=>v);

function qualBox(j){
  if(j.q.includes('unk'))return `<div class="qual q-unk">資格要件：はっきりしない<small>${esc(j.qn)}</small></div>`;
  if(j.q.includes('none'))return `<div class="qual q-ok">資格なしでも応募できます<small>${esc(j.qn)}</small></div>`;
  return `<div class="qual q-need">応募できる資格：${esc(j.q.map(x=>QL[x]||x).join(' / '))}<small>${esc(j.qn)}</small></div>`;
}
function render(){
  if(!keep)lim=30;keep=false;drawCities();
  const h=heldSet(),showU=$('#unk').checked,fr=$('#fresh').checked,kw=$('#kw').value.trim().toLowerCase();
  const out=J.filter(j=>{
    const f=fieldOf(j);
    if(st.fields.size&&!(st.fields.has(f)||(f==='b')))return false;
    if(!areaOk(j.c))return false;
    if(st.types.size&&!st.types.has(j.t))return false;
    if(st.emps.size&&!empOf(j).some(x=>st.emps.has(x)))return false;
    if(fr&&!j.f)return false;
    if(j.q.includes('unk')){if(!showU)return false}
    else if(h&&!canApply(j,h))return false;
    if(kw&&![j.c,j.a,j.o,j.n,j.d,j.p,j.qn,j.e,TT[j.t]].join(' ').toLowerCase().includes(kw))return false;
    if($('#favonly').checked&&!fv.has(j._id))return false;
    return true});
  out.sort((a,b)=>byPr(a,b)||(a.q.includes('unk')-b.q.includes('unk'))||(b.f-a.f));
  shown=out;$('#cnt').textContent=out.length;$('.morebox').hidden=out.length<=lim;$('#more').textContent=`もっと見る（残り${out.length-lim}件）`;
  $('#what').textContent=st.q.size?'（選んだ資格：'+[...st.q].map(qlabel).join('、')+'）':'';
  $('#list').innerHTML=out.length?out.slice(0,lim).map(j=>{const f=fieldOf(j);return `<article class="job" data-id="${esc(j._id)}">
${prOf(j)?REC:''}<div class="tags">${f!=='s'?'<span class="tg k">高齢者</span>':''}${f!=='k'?'<span class="tg s">障害者</span>':''}<span class="tg">${esc(j.c)}</span><span class="tg">${esc(TT[j.t])}</span><span class="tg">${esc(j.e)}</span></div>
<h3>${esc(j.n)}</h3><p class="org">${esc(j.o)}${j.a?'／'+esc(j.a):''}</p>
${qualBox(j)}
<dl><dt>給与</dt><dd class="pay">${esc(j.p)}</dd><dt>仕事</dt><dd>${esc(j.d)}</dd></dl>
<div class="foot"><span class="${j.f?'':'old'}">掲載元の更新日：${esc(j.up)}${j.f?'':'（要確認）'}${esc(chkTxt(j))}</span>${KIT.favBtn(j._id,fv.has(j._id))}${KIT.srcBox([{u:j.u,src:j.src}])}</div>
</article>`}).join(''):'<div class="empty">条件に合う求人がありません。条件を減らすか、「資格要件がはっきりしない求人も表示」にチェックを入れてください。</div>';
  counts();
}
function counts(){KIT.panelCounts(ROOT,{all:J.length,fav:J.filter(j=>fv.has(j._id)).length,shown:shown.length})}
const qtxt=j=>j.q.includes('unk')?'資格要件：はっきりしない':j.q.includes('none')?'資格なしでも応募できます':'応募できる資格：'+j.q.map(x=>QL[x]||x).join(' / ');
function cell(j){const f=fieldOf(j);return `<div class="tg">${prOf(j)?'<span style="background:#d9472f;color:#fff;font-weight:700">★ おすすめ</span>':''}${f!=='s'?'<span class="k">高齢者</span>':''}${f!=='k'?'<span class="s">障害者</span>':''}<span>${esc(j.c)}</span><span>${esc(TT[j.t])}</span><span>${esc(j.e)}</span></div>
<div class="t">${esc(j.n)}</div><div class="o">${esc(j.o)}${j.a?'／'+esc(j.a):''}</div>
<div class="hl">${esc(qtxt(j))}</div>${j.qn?`<div class="r">${esc(j.qn)}</div>`:''}
<div class="r"><b>給与</b>${esc(j.p)}</div>
<div class="r"><b>仕事</b>${esc(j.d)}</div>
${KIT.cellSrc([{u:j.u,src:j.src}],'掲載元の更新日：'+esc(j.up)+(j.f?'':'（要確認）')+esc(chkTxt(j)))}`}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);ga('kyujin_fav',{on:on?1:0});if($('#favonly').checked&&!on)render();else counts()});
$('#favonly').addEventListener('change',render);
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(btn=>btn.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown';
  const items=m==='all'?J:m==='fav'?J.filter(j=>fv.has(j._id)):shown;
  ga('kyujin_print',{mode:m,count:items.length});
  KIT.openPrint({dl:btn.classList.contains('kit-dl'),items,cell,label:{all:'すべて',fav:'お気に入りのみ',shown:'いま表示している条件のもの'}[m],title:'介護士の求人検索（受講生用）',file:'介護士の求人'});
}));
['#unk','#fresh'].forEach(s=>$(s).addEventListener('change',render));
$('#list').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const art=a.closest('.job');const n=art?.querySelector('h3')?.textContent||'';const j=J.find(x=>x.n===n)||{};ga('kyujin_job_click',{job_name:n.slice(0,100),job_city:j.c||'',job_type:TT[j.t]||'',job_org:(j.o||'').slice(0,100)})});
ROOT.querySelectorAll('#q1,#q2,#q3').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b&&b.getAttribute('aria-pressed')==='true')ga('kyujin_filter_qual',{qual:qlabel(b.dataset.v)})}));
$('#kw').addEventListener('input',render);
$('#reset').addEventListener('click',()=>{for(const k in st)st[k].clear();ROOT.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed','false'));$('#unk').checked=true;$('#fresh').checked=false;$('#favonly').checked=false;$('#kw').value='';render()});
render();
};


{
const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const msg=ROOT.querySelector('#'+'gmsg'),btn=ROOT.querySelector('#'+'gbtn'),pw=ROOT.querySelector('#'+'gpw');
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const load=fetch(DATA_URL+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});
async function unlock(pass){
  const p=await load;
  const enc=new TextEncoder();
  const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(p.salt),iterations:p.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(p.iv)},key,b64d(p.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
function open(data){
  const jobs=(data.jobs||[]).filter(j=>!j.exp||j.exp>=today);
  ROOT.querySelector('#'+'upd').textContent='情報の最終更新：'+(data.at||'不明');
  ROOT.querySelector('#'+'gate').hidden=true;ROOT.querySelector('#'+'app').hidden=false;
  __start(jobs);ga('kyujin_unlock',{job_count:jobs.length});
}
ROOT.querySelector('#'+'gform').addEventListener('submit',async e=>{
  e.preventDefault();btn.disabled=true;msg.textContent='確認しています…';
  try{const d=await unlock(pw.value);try{sessionStorage.setItem('kpw',pw.value)}catch(_){}open(d)}
  catch(err){msg.textContent=err===0?'データを読み込めませんでした。時間をおいて開き直してください。':'パスワードが違います。';if(err!==0)ga('kyujin_unlock_fail',{})}
  finally{btn.disabled=false}
});
let saved=null;try{saved=sessionStorage.getItem('kpw')}catch(_){}
if(saved)unlock(saved).then(open).catch(()=>{});
}

})();
