/* 仕事の相談窓口・就職フェアの検索
   ページに <div id="sds"></div> と、このファイルを読み込む <script> を置いて使います。
   入力した住所は端末の中だけで使い、保存も送信もしません。 */
(function(){
const ROOT=document.getElementById('sds');if(!ROOT)return;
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

const D={"at":"2026年12月26日","ea":"2026年12月26日","o":[["ハローワーク神戸","650-0025","神戸市中央区相生町1-3-1","078-362-8609","078-362-2027","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク神戸 三田出張所","669-1531","三田市天神1-5-25","079-563-8609","079-563-8607","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク灘","657-0833","神戸市灘区大内通5-2-2","078-861-8609","078-861-8001","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク尼崎","660-0827","尼崎市西大物町12-41 アマゴッタ2階","06-7664-8609","06-6487-0353","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク西宮","662-0911","西宮市池田町13-3 JR西宮駅南庁舎2～4階","0798-22-8600","0798-22-8627","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク姫路","670-0947","姫路市北条字中道250","079-222-8609","079-222-8611","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク加古川","675-0017","加古川市野口町良野1742","079-421-8609","079-422-2613","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク伊丹","664-0881","伊丹市昆陽1-1-6 伊丹労働総合庁舎","072-772-8609","072-772-8629","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク明石","673-0891","明石市大明石町2-3-37","078-912-2277","078-912-2297","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク豊岡","668-0024","豊岡市寿町8-4","0796-23-3101","0796-24-4881","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク豊岡 香住出張所","669-6544","美方郡香美町香住区香住844-1","0796-36-0136","0796-36-3471","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク豊岡 八鹿出張所","667-0021","養父市八鹿町八鹿1121-1","079-662-2217","079-662-7169","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク豊岡 和田山分室","669-5202","朝来市和田山町東谷105-2","079-672-2116","079-672-0838","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク西脇","677-0015","西脇市西脇885-30 西脇地方合同庁舎","0795-22-3181","0795-22-3969","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク洲本","656-0021","洲本市塩屋2丁目4-5 兵庫県洲本総合庁舎1階","0799-22-0620","0799-22-6750","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク柏原","669-3309","丹波市柏原町柏原1569","0795-72-1070","0795-72-1282","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク柏原 篠山出張所","669-2341","丹波篠山市郡家403-11","079-552-0092","079-552-5579","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク西神","651-2273","神戸市西区糀台5-3-8","078-991-1100","078-991-7244","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク龍野","679-4167","たつの市龍野町富永1005-48","0791-62-0981","0791-62-0989","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク龍野 相生出張所","678-0031","相生市旭1-3-18 相生地方合同庁舎","0791-22-0920","0791-22-0939","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク龍野 赤穂出張所","678-0232","赤穂市中広字北907-8","0791-42-2376","0791-43-7908","平日 8:30～17:15","仕事の相談と紹介、雇用保険、職業訓練の相談ができます。雇用保険の適用手続きは16:00までです。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワーク尼崎 人材支援総合コーナー","660-0827","尼崎市西大物町12-41 アマゴッタ2階","06-7664-8607","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","ハローワーク尼崎「人材支援総合コーナー」（2026年12月確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_05104.html",["人材支援総合コーナーの案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf"]],["ハローワーク西宮 人材支援総合コーナー","662-0911","西宮市池田町13-3 JR西宮駅南庁舎2～4階","0798-22-8600","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。電話は音声案内のあと「41#」を押します。","gk","ハローワーク西宮「イベント情報」（2026年12月確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00388.html",["ハローワーク西宮 人材支援総合コーナーのチラシ（2022年）","https://www.nishi.or.jp/kurashi/rodo/shigoto/fukushijinzai.files/2022hellowork-chirashi.pdf"]],["ハローワーク伊丹 人材支援総合コーナー","664-0881","伊丹市昆陽1-1-6 伊丹労働総合庁舎","072-772-8616","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","兵庫労働局「人材支援総合コーナー」案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf",["ハローワーク伊丹 人材支援総合コーナーのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002104250.pdf"]],["ハローワーク神戸 人材支援総合コーナー","650-0025","神戸市中央区相生町1-3-1","078-362-4602","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","ハローワーク神戸「人材支援総合コーナー」（2026年12月確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_03691.html",["ハローワーク神戸 人材支援総合コーナーのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002131825.pdf"]],["ハローワーク灘 人材支援総合コーナー","657-0833","神戸市灘区大内通5-2-2","078-861-7982","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","兵庫労働局「人材支援総合コーナー」案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf",["人材支援総合コーナーの案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf"]],["ハローワーク姫路 人材支援総合コーナー","670-0947","姫路市北条字中道250","079-222-4431","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","兵庫労働局「人材支援総合コーナー」案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf",["人材支援総合コーナーの案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf"]],["ハローワーク加古川 人材支援総合コーナー","675-0017","加古川市野口町良野1742","079-421-8624","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","兵庫労働局「人材支援総合コーナー」案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf",["人材支援総合コーナーの案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf"]],["ハローワーク明石 人材支援総合コーナー","673-0891","明石市大明石町2-3-37","078-912-2305","","平日 8:30～17:15","医療・介護・保育・建設・警備・運輸の仕事を探す人の専門窓口です。資格や経験がない人も相談できます。","gk","兵庫労働局「人材支援総合コーナー」案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf",["人材支援総合コーナーの案内（2022年3月）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001659646.pdf"]],["兵庫県福祉人材センター","651-0062","神戸市中央区坂口通2-1-1 兵庫県福祉センター1階","078-271-3881","078-271-3882","平日 8:45～17:30","福祉・介護の仕事の無料職業紹介、資格の取り方の相談、就職フェアを行う県の指定機関です。県内どこに住んでいても、予約なしで相談できます。","k","兵庫県福祉人材センター「福祉の相談をしたい」（2026年12月確認）","https://hyogo-fukushijob.com/recruit/consultation/",["ハローワークでの巡回相談の日程（2026年度）","https://hyogo-fukushijob.com/cms2/wp-content/uploads/2026/03/hellowork_r8.pdf"]],["マザーズハローワーク尼崎","661-0012","尼崎市南塚口町2-12-18 塚口若松ビル2階","06-6421-0810","06-6429-2027","平日 9:00～17:00","子育てや介護と両立できる仕事の相談ができます。雇用保険と職業訓練の手続きはできません。","w","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["しごとサポートウェーブにしきた","663-8204","西宮市高松町4-8 プレラにしのみや4階","0798-68-1021","0798-68-1023","平日 9:00～17:00","西宮市とハローワークの窓口です。働きたい女性を中心に、予約優先で相談を受けます（相談は9:30～16:00）。","w","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",["しごとサポートウェーブにしきたのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002802387.pdf"]],["ワークサポート宝塚","665-0845","宝塚市栄町2-1-2 ソリオ2 7階","0797-81-4400","0797-81-4402","平日 9:00～17:00","宝塚市とハローワーク西宮の窓口です。求人の閲覧、仕事の相談、紹介状の発行ができます。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",["ワークサポート宝塚のチラシ","https://www.city.takarazuka.hyogo.jp/_res/projects/default_project/_page_/001/001/076/20260325.pdf"]],["川西しごと・サポートセンター","666-0015","川西市小花1-8-1-206 パレットかわにし2階","072-757-6380","072-758-9456","平日 9:00～17:00","川西市とハローワーク伊丹の窓口です。求人の検索、仕事の相談と紹介ができます。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワークプラザ三宮","651-0088","神戸市中央区小野柄通7-1-1 日本生命三宮駅前ビル1階","078-231-8609","078-231-8610","平日 10:00～18:30／第2・4土曜 10:00～17:00","仕事の相談と紹介の窓口です。雇用保険と職業訓練の手続きはできません。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["三宮わかものハローワーク","651-0088","神戸市中央区小野柄通7-1-1 日本生命三宮駅前ビル1階","078-231-8606","","平日 10:00～18:30／第2・4土曜 10:00～17:00","若い人のための仕事の相談窓口です。","y","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["マザーズハローワーク三宮","651-0088","神戸市中央区小野柄通7-1-1 日本生命三宮駅前ビル1階","078-231-8603","078-231-8610","平日 10:00～18:30／第2・4土曜 10:00～17:00","子育てなどと両立できる仕事の相談窓口です。","w","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["神戸新卒応援ハローワーク","650-0044","神戸市中央区東川崎町1-1-3 神戸クリスタルタワー12階","078-361-1151","","平日 10:00～18:00","大学などを卒業する予定の人の窓口です。","y","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["女性就業相談室","650-0044","神戸市中央区東川崎町1-1-3 神戸クリスタルタワー7階 県立男女共同参画センター内","078-360-8260","","平日 9:00～17:00","働きたい女性の相談窓口です。","w","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["ハローワークステーション姫路","670-0927","姫路市駅前町265 姫路KTビル3階","079-285-1186","","平日 10:00～18:00","仕事の相談と紹介の窓口です。マザーズコーナーもあります。","gw","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["三木市ふるさとハローワーク","673-0433","三木市福井1933-12 サンライフ三木1階","0794-86-8609","0794-86-8616","火～土曜 9:00～17:00","仕事の相談と紹介の窓口です。雇用保険と職業訓練の手続きはできません。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["加西市ふるさとハローワーク","675-2312","加西市北条町北条28-1 アスティアかさい4階","0790-42-7600","0790-42-7601","平日 9:00～17:00","仕事の相談と紹介の窓口です。雇用保険と職業訓練の手続きはできません。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["丹（まごころ）ワークサポートたんば","669-4192","丹波市春日町黒井811 丹波市役所春日庁舎1階","0795-74-3660","0795-74-3662","平日 9:00～16:30","丹波市とハローワークの窓口です。","g","兵庫労働局「ハローワークの所在地一覧・管轄」（2026年12月26日確認）","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/roudoukyoku/info_hellowork.html",""],["尼崎市 しごと支援課（就労相談・無料職業紹介）","660-0876","尼崎市竹谷町2丁目183 出屋敷リベル3階","06-6430-7635","06-6430-7638","平日 9:00～17:00","就職や転職の相談、履歴書や面接の準備、市の無料職業紹介。市外の人も相談できます。電話で予約してください。","c","尼崎市「無料職業紹介窓口（求職者向け）」（2026年6月30日更新）","https://www.city.amagasaki.hyogo.jp/kurashi/hataraku/job/1041652/1019655.html",["就労相談窓口のチラシ","https://www.city.amagasaki.hyogo.jp/_res/projects/default_project/_page_/001/019/655/syurousoudan.202612121212.pdf"]],["しごと・くらしサポートセンター尼崎北","661-0012","尼崎市南塚口町2丁目1-1 塚口さんさんタウン1番館5階","06-4950-0584","06-6428-5109","平日 9:00～17:00","仕事が見つからない、生活が苦しいなどの相談窓口です。JR神戸線より北に住む人はこちら。","cl","尼崎市「しごと・くらしサポートセンター尼崎」（2026年12月確認）","https://www.city.amagasaki.hyogo.jp/kurashi/seikatusien/1001977/1004321.html",["しごと・くらしサポートセンター尼崎のチラシ","https://www.city.amagasaki.hyogo.jp/_res/projects/default_project/_page_/001/004/321/kurasapotirasi2025.pdf"]],["しごと・くらしサポートセンター尼崎南","660-0876","尼崎市竹谷町2丁目183 出屋敷リベル5階","06-6415-6287","06-6430-6807","平日 9:00～17:00","仕事が見つからない、生活が苦しいなどの相談窓口です。JR神戸線より南に住む人はこちら。","cl","尼崎市「しごと・くらしサポートセンター尼崎」（2026年12月確認）","https://www.city.amagasaki.hyogo.jp/kurashi/seikatusien/1001977/1004321.html",["しごと・くらしサポートセンター尼崎のチラシ","https://www.city.amagasaki.hyogo.jp/_res/projects/default_project/_page_/001/004/321/kurasapotirasi2025.pdf"]],["伊丹市 くらし・相談サポートセンター","664-8503","伊丹市千僧1-1 伊丹市役所1階","072-780-4344","072-784-8006","平日 9:00～17:30","仕事さがしを就労支援員が1対1で手伝います。生活の困りごと、無料職業紹介も受け付けます。","cl","伊丹市「仕事やくらしについての相談窓口」（2026年12月確認）","https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/JIRITU_SOUDAN/soudan/SEIKATSU_SEIDO.html",""],["Job Chance にしのみや（西宮市就業サポートセンター）","","西宮市松原町2-37 西宮市立勤労会館2階","0798-61-8201","","平日 9:00～17:30（12:00～13:00を除く。最終受付16:30）","市内に住む人、働く人、学ぶ人の就職を手伝い、仕事を紹介します。登録が必要で、予約優先です。","c","西宮市「Job Chance にしのみや」（2026年4月1日更新）","https://www.nishi.or.jp/smph/kurashi/rodo/shigoto/0994161202009300.html",["Job Chance にしのみやのチラシ","https://www.nishi.or.jp/kurashi/rodo/shigoto/0994161202009300.files/20260401JobChancevira-kyushokusha.pdf"]],["福祉のお仕事相談窓口（西宮市内）","662-0913","西宮市染殿町8-17 西宮市総合福祉センター2階","078-271-3881","","毎週火曜 13:00～17:00（祝日を除く）","兵庫県福祉人材センターが西宮市内に開く、福祉・介護の仕事の相談窓口です。電話は福祉人材センター（神戸）につながります。","ck","西宮市「福祉・介護の仕事を探している方へ」（2026年10月19日更新）","https://www.nishi.or.jp/kurashi/rodo/shigoto/fukushijinzai.html",["福祉のお仕事相談窓口のチラシ（2026年度の日程）","https://hyogo-fukushijob.com/cms2/wp-content/uploads/2026/03/sougouhukushi_nishinomiya.pdf"]],["西宮若者サポートステーション","","西宮市松原町2-37 西宮市立勤労会館1階","0798-31-5951","","平日と第2土曜 9:30～18:00","15～49歳で仕事についていない人と、その保護者の相談窓口です。","cy","西宮市「西宮若者サポートステーション」（2026年1月5日更新）","https://www.nishi.or.jp/kurashi/rodo/shigoto/wakamono-jiritsu.html",""],["はたらく応援センター（宝塚市）","","宝塚市栄町2-1-1 ソリオ1 3階","0797-87-4351","0797-85-7799","","宝塚市に住む人の、働くことの相談と準備の窓口です。ブランクがある人も相談できます。","cl","宝塚市「働く相談窓口」（2025年9月18日更新）","https://www.city.takarazuka.hyogo.jp/kenkofukushi/seikatsushien/1051441/1038804.html",""],["若者しごと相談（ワークサポート宝塚）","665-0845","宝塚市栄町2-1-2 ソリオ2 7階","0797-81-4403","0797-81-4402","平日 10:00～16:00（予約制）","若い人と、再就職を目指す女性の個別相談です。応募書類の添削や模擬面接もあります。年齢の目安は、市は40歳未満、ハローワークは49歳までと案内しています。","cyw","宝塚市「働く相談窓口」（2025年9月18日更新）","https://www.city.takarazuka.hyogo.jp/kenkofukushi/seikatsushien/1051441/1038804.html",["若者しごと相談のチラシ","https://www.city.takarazuka.hyogo.jp/_res/projects/default_project/_page_/001/001/076/wakahiroba.pdf"]],["宝塚地域若者サポートステーション","","宝塚市栄町2-1-1 ソリオ1 3階","0797-69-6305","0797-69-6315","","15～49歳で働くことに悩む人と、その保護者の相談窓口です。予約と登録が必要です。伊丹市役所での相談もあります。","cy","宝塚市「働く相談窓口」（2025年9月18日更新）","https://www.city.takarazuka.hyogo.jp/kenkofukushi/seikatsushien/1051441/1038804.html",""],["宝塚市 せいかつ応援センター","665-8665","宝塚市東洋町1-1 宝塚市役所1階","0797-77-1822","","平日 9:00～17:00","仕事やお金など、生活の困りごとの相談窓口です。","cl","宝塚市「生活困窮者自立支援事業」（2026年12月確認）","https://www.city.takarazuka.hyogo.jp/1060682/1060706/seikatsushien/1051449/index.html",["せいかつ応援センターのチラシ","https://www.city.takarazuka.hyogo.jp/_res/projects/default_project/_page_/001/051/449/seikatsu4.pdf"]],["若者キャリアサポート川西","666-0015","川西市小花1-8-1 パレットかわにし2階","070-5652-7299","","予約の電話：平日 10:00～12:00、13:00～16:00","おおむね40歳までの人の就職相談です。応募書類の添削や面接の準備もできます。予約優先です。","cy","川西市「若者キャリアサポート川西」（2026年12月確認）","https://www.city.kawanishi.hyogo.jp/kurashi/shouhi_soudan/1011647/1010033/1016195.html",["若者キャリアサポート川西のチラシ","https://www.city.kawanishi.hyogo.jp/_res/projects/default_project/_page_/001/016/195/chirashi_20250612.pdf"]],["芦屋市 総合相談窓口","","芦屋市呉川町14-9 芦屋市保健福祉センター内","0797-31-0681","0797-32-7529","平日 9:00～17:00","「働きたくても働けない」など、生活全体の困りごとの相談窓口です。","cl","芦屋市「相談窓口一覧」（2026年7月）","https://www.city.ashiya.lg.jp/kenkou/documents/soudanmadoguti2026.pdf",["芦屋市の相談窓口一覧（2026年7月）","https://www.city.ashiya.lg.jp/kenkou/documents/soudanmadoguti2026.pdf"]],["女性のためのステップ相談（芦屋市男女共同参画センター）","","芦屋市精道町8-20","0797-38-2022","","相談は平日 9:00～17:00（土曜は要相談）","女性の再就職や起業の相談に、キャリアカウンセラーが応じます。申し込みが必要です。オンラインでも相談できます。","cw","芦屋市「女性活躍推進」（2026年12月確認）","https://www.city.ashiya.lg.jp/danjo/jyoseikatuyaku.html",["女性のためのステップ相談のチラシ","https://www.city.ashiya.lg.jp/danjo/documents/r8sutepusoudantirasi.pdf"]]],"z":[["阪神","尼崎市",3,[21,43,44,45,30],[]],["阪神","西宮市",4,[22,48,47,31,49],[]],["阪神","芦屋市",4,[22,55,56,31,49],[]],["阪神","伊丹市",7,[23,46,52],[]],["阪神","宝塚市",4,[22,32,50,51,52,53],[]],["阪神","川西市",7,[23,33,54],[]],["阪神","三田市",1,[],[]],["阪神","猪名川町",7,[23],[]],["神戸","神戸市東灘区",2,[25,34,35,36,37,38],[]],["神戸","神戸市灘区",2,[25,34,35,36,37,38],[]],["神戸","神戸市中央区",0,[24,34,35,36,37,38],[[["旭通","吾妻通","生田町","磯上通","磯辺通","小野柄通","小野浜町","籠池通","上筒井通","神若通","北本町通","国香通","雲井通","熊内町","熊内橋通","御幸通","琴ノ緒町","坂口通","東雲通","神仙寺通","大日通","筒井町","中尾町","中島通","二宮町","布引町","野崎通","旗塚通","八幡通","浜辺通","日暮通","葺合町","真砂通","南本町通","宮本通","八雲通","若菜通","脇浜海岸通","脇浜町","割塚通"],2,[25]]]],["神戸","神戸市兵庫区",0,[24,34,35,36,37,38],[]],["神戸","神戸市北区",0,[24,34,35,36,37,38],[[["有野台","有野町","有野中町","唐櫃六甲台","有馬町","淡河町","大沢町","鹿の子台北町","鹿の子台南町","唐櫃台","京地","道場町","長尾町","西山","八多町","東有野台","東大池","藤原台北町","藤原台中町","藤原台南町","赤松台","上津台","菖蒲が丘"],1,[]]]],["神戸","神戸市長田区",0,[24,34,35,36,37,38],[]],["神戸","神戸市須磨区",0,[24,34,35,36,37,38],[]],["神戸","神戸市垂水区",0,[24,34,35,36,37,38],[]],["神戸","神戸市西区",17,[34,35,36,37,38],[[["曙町","天が岡","伊川谷町有瀬","伊川谷町上脇","伊川谷町潤和","伊川谷町長坂","伊川谷町別府","池上","今寺","岩岡町","枝吉","王塚台","大沢","大津和","上新地","北別府","小山","白水","玉津町","天王山","中野","長畑町","福吉台","二ツ屋","丸塚","水谷","南別府","宮下","持子","森友","竜が岡","和井取"],8,[28]]]],["東播磨・北播磨","明石市",8,[28],[]],["東播磨・北播磨","加古川市",6,[27],[]],["東播磨・北播磨","高砂市",6,[27],[]],["東播磨・北播磨","稲美町",6,[27],[]],["東播磨・北播磨","播磨町",6,[27],[]],["東播磨・北播磨","三木市",17,[40],[]],["東播磨・北播磨","加西市",13,[41],[]],["東播磨・北播磨","西脇市",13,[],[]],["東播磨・北播磨","小野市",13,[],[]],["東播磨・北播磨","加東市",13,[],[]],["東播磨・北播磨","多可町",13,[],[]],["中播磨・西播磨","姫路市",5,[26,39],[[["安富町"],18,[]]]],["中播磨・西播磨","神河町",5,[26,39],[]],["中播磨・西播磨","市川町",5,[26,39],[]],["中播磨・西播磨","福崎町",5,[26,39],[]],["中播磨・西播磨","太子町",5,[26,39],[]],["中播磨・西播磨","たつの市",18,[],[]],["中播磨・西播磨","宍粟市",18,[],[]],["中播磨・西播磨","佐用町",18,[],[]],["中播磨・西播磨","相生市",19,[],[]],["中播磨・西播磨","上郡町",19,[],[]],["中播磨・西播磨","赤穂市",20,[],[[["西有年","東有年","有年横尾","有年楢原","有年原","有年牟礼"],19,[]]]],["但馬","豊岡市",9,[],[]],["但馬","養父市",11,[],[]],["但馬","朝来市",12,[],[]],["但馬","香美町",10,[],[]],["但馬","新温泉町",10,[],[]],["丹波・淡路","丹波市",15,[42],[]],["丹波・淡路","丹波篠山市",16,[],[]],["丹波・淡路","洲本市",14,[],[]],["丹波・淡路","淡路市",14,[],[]],["丹波・淡路","南あわじ市",14,[],[]]],"e":[["2027-01-06","","13:30～15:30","有料老人ホーム イリーゼ神戸北須磨 会社説明会＆個別相談会","k","神戸","ハローワーク神戸 2階","神戸市中央区相生町1-3-1","看護職（看護師・准看護師）と、初任者研修以上の資格がある介護職","予約不要","ハローワーク神戸 人材支援総合コーナー","078-362-4602","ハローワーク神戸「イベント情報一覧」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_03566.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002925268.pdf"]],["2027-01-08","","13:30～16:30","福祉のお仕事巡回相談（兵庫県福祉人材センター）","k","阪神","ハローワーク尼崎","尼崎市西大物町12-41 アマゴッタ2階","福祉の仕事を考えている人","予約制（1日4組）","ハローワーク尼崎","06-7664-8607","ハローワーク尼崎「1月カレンダー」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002926344.pdf",["この催しのチラシ","https://hyogo-fukushijob.com/cms2/wp-content/uploads/2026/03/hellowork_amagasaki.pdf"]],["2027-01-12","","13:30～15:30","介護老人保健施設 ヴィラ光陽 事業所説明＆個別相談会","k","神戸","ハローワーク神戸 2階","神戸市中央区相生町1-3-1","介護職・看護職に興味のある人","予約不要（先着順）","ハローワーク神戸 人材支援総合コーナー","078-362-4602","ハローワーク神戸「イベント情報一覧」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_03566.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002925276.pdf"]],["2027-01-12","","13:00～15:30（12:50集合）","兵庫県社会福祉事業団 総合リハビリテーションセンター 見学会","k","神戸","総合リハビリテーションセンター（現地集合）","神戸市西区曙町1070","障害者支援施設などの仕事に興味のある人","予約制","ハローワーク明石 人材支援総合コーナー","078-912-2305","ハローワーク明石のチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002930310.pdf",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002930310.pdf"]],["2027-01-13","","10:15～11:15","キャリアチェンジセミナー 福祉編","k","阪神","ハローワーク尼崎","尼崎市西大物町12-41 アマゴッタ2階","福祉の仕事に興味がある人","予約制","ハローワーク尼崎 職業相談部門","06-7664-8607","ハローワーク尼崎「1月カレンダー」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002926344.pdf",["1月のイベントカレンダー","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002926344.pdf"]],["2027-01-13","","13:30～","子どもと関わるお仕事ガイダンス 会社説明会＆個別相談会","h","神戸","ハローワーク神戸 5階大会議室","神戸市中央区相生町1-3-1","保育士、児童指導員などに興味のある人。資格や経験がない人も相談できます","予約制（25名）","ハローワーク神戸 人材支援総合コーナー","078-362-4602","ハローワーク神戸のチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002931654.pdf",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002931654.pdf"]],["2027-01-18","2027-01-29","午前 10:00～11:30、日によって午後 14:00～15:30","警備Weeks 説明会＆面接会","g","阪神","ハローワーク尼崎","尼崎市西大物町12-41 アマゴッタ2階","警備の仕事に興味がある人（日替わりで9社）","予約不要","ハローワーク尼崎 人材支援総合コーナー","06-7664-8607","ハローワーク尼崎「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00547.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002941007.pdf"]],["2027-01-19","","13:30～14:30","介護施設見学会（介護老人保健施設はくほう）","k","阪神","介護老人保健施設はくほう（現地集合）","尼崎市若王寺3丁目13-20","介護の仕事に興味のある人。ハローワークの求職登録が必要です","予約制（10名程度）","ハローワーク尼崎 人材支援総合コーナー","06-7664-8607","ハローワーク尼崎「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00547.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002939919.pdf"]],["2027-01-20","","13:30～16:30","路線バス運転者 就職相談フェア","g","阪神","ハローワーク西宮 3階大会議室","西宮市池田町13-3","バスの運転者に興味がある人（年齢の条件あり）","予約制（各社6名程度）","ハローワーク西宮 職業相談部門（音声案内のあと「41#」）","0798-22-8600","ハローワーク西宮「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00388.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002918929.pdf"]],["2027-01-25","","14:00～15:30","看護補助者お仕事セミナー","k","阪神","ハローワーク西宮 3階大会議室","西宮市池田町13-3","看護補助の仕事に興味のある人","予約制（25名・先着順）","ハローワーク西宮 人材支援総合コーナー（音声案内のあと「41#」）","0798-22-8600","ハローワーク西宮「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00388.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002937633.pdf"]],["2027-01-26","","13:30～16:30（1人30分）","福祉のお仕事巡回相談（兵庫県福祉人材センター）","k","阪神","ハローワーク西宮","西宮市池田町13-3","福祉の仕事を考えている人","予約制","ハローワーク西宮（音声案内のあと「41#」）","0798-22-8600","ハローワーク西宮「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00388.html",["この催しのチラシ","https://hyogo-fukushijob.com/cms2/wp-content/uploads/2026/03/hellowork_nishinomiya.pdf"]],["2027-01-28","","10:00～11:00","保育園見学会（おさなご保育園）","h","阪神","おさなご保育園（現地集合）","尼崎市塚口本町1-21-10","保育士・看護師の資格がある人","予約制（5名程度）","ハローワーク尼崎 人材支援総合コーナー","06-7664-8607","ハローワーク尼崎「イベント情報」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_00547.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002940187.pdf"]],["2027-01-28","","13:00～16:00","障害学生のための就職面接会","sd","神戸","ハローワーク神戸 5階大会議室","神戸市中央区相生町1-3-1","障害のある学生と、大学などを卒業して3年以内の人（手帳か診断書が必要）","予約制（1月6日から最寄りのハローワークで受付）","兵庫労働局 職業対策課","078-367-0810","兵庫労働局「障害学生のための就職面接会」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_05189.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002939874.pdf"]],["2027-02-16","2027-02-17","16日 13:30～16:30／17日 9:30～12:30、13:30～16:30","こうべ・あかし地域 障害者就職面接会","d","神戸","シマブンホール（BBプラザ4階）","神戸市灘区岩屋中町4-2-7","ハローワークで障害者登録をしている人","予約制（1月26日～2月8日にハローワークで受付）","ハローワーク神戸","078-362-4571","兵庫労働局「こうべ・あかし地域障害者就職面接会」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_05187.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002932536.pdf"]],["2027-02-17","","12:30～16:00","ひょうご企業発見フェア","s","神戸","スペースアルファ三宮（センタープラザ6階）とオンライン","神戸市中央区三宮町1-9-1","2028年3月以降に卒業する学生（2027年3月に卒業する人も可）","予約制（会場は先着70名）","兵庫県 労政福祉課","078-362-3357","兵庫県「合同就職説明会・面接会一覧」（2026年12月24日更新）","https://web.pref.hyogo.lg.jp/sr04/mensetsukai-ichiran.html",["この催しのチラシ","https://web.pref.hyogo.lg.jp/sr04/documents/20261224111112.pdf"]],["2027-03-05","","13:00～16:30","兵庫県合同企業説明会","s","神戸","神戸駅前研修センター3階","神戸市中央区中町通2-3-1","学生と、卒業して3年以内の人","予約不要","兵庫県 労政福祉課","078-362-3357","兵庫県「合同就職説明会・面接会一覧」（2026年12月24日更新）","https://web.pref.hyogo.lg.jp/sr04/mensetsukai-ichiran.html",["この催しのチラシ","https://web.pref.hyogo.lg.jp/sr04/documents/20261217154921.pdf"]],["2027-03-14","","13:00～16:30（入場は16:00まで）","福祉の就職総合フェア in HYOGO","k","神戸","神戸国際展示場 2号館","神戸市中央区港島中町6-11-1","福祉の仕事に関心がある人はだれでも。資格や経験は問いません。無料","公式ページで確認","兵庫県福祉人材センター","078-271-3881","兵庫県福祉人材センター「福祉の就職総合フェア」","https://hyogo-fukushijob.com/events/event/576/",["この催しのチラシ","https://hyogo-fukushijob.com/cms2/wp-content/uploads/2026/01/d3ffb2dc6790e40ffaf0182d7a4e925a.pdf"]],["2027-03-19","","13:00～16:00（セミナーは12:20から）","2027合同企業説明会 就職フェアINたじま","s","但馬","アイティ7階「ほっとステージ」","豊岡市大手町4-5","2027年・2028年に卒業する学生、1・2回生、保護者、おおむね3年以内の既卒の人、若い人","予約不要（オンラインは3月17日までに予約）","ハローワーク豊岡","0796-23-3101","兵庫労働局「就職フェアINたじま」","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/newpage_05182.html",["この催しのチラシ","https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/001853762.pdf"]]]};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
KIT.style();ROOT.classList.add('kitr');
const fv=KIT.favs('sds-fav'),oid=i=>'o:'+D.o[i][0],eid=e=>'e:'+e[0]+e[3];
const RG=[...new Set(D.z.map(z=>z[0]))];
const TG=[['','すべて'],['k','介護・福祉の仕事'],['y','若い人'],['w','女性・子育て中'],['l','生活の困りごとも']];
const ET=[['','すべて'],['k','介護・福祉'],['h','保育'],['g','いろいろな仕事'],['s','学生・若い人'],['d','障害のある人']];
const EN={k:'介護・福祉',h:'保育',g:'いろいろな仕事',s:'学生・若い人',d:'障害のある人'};
ROOT.innerHTML=`<style>#sds{color-scheme:light;--bg:#fff;--ink:#333;--sub:#666;--line:#e8dcc0;--band:#8c6d2c;--coral:#c9501f;--chip:#fbf6ea;--ok:#0f6b50;--okbg:#e3f5ee;--warn:#7a4f00;--warnbg:#fff3d6;background:var(--bg);color:var(--ink);font:17px/1.65 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;overflow-x:clip}
#sds *{box-sizing:border-box;min-width:0}#sds [hidden]{display:none!important}
#sds :is(h1,h2,h3){border:0;padding:0;background:none;letter-spacing:normal;text-align:left;font-family:inherit}#sds :is(h1,h2,h3)::before,#sds :is(h1,h2,h3)::after{content:none}#sds :is(ul,dl,dt,dd,figure,p,li){background:none;border:0;box-shadow:none}#sds :is(li,dt,dd)::before{content:none}#sds button{appearance:none;letter-spacing:normal;text-transform:none;box-shadow:none}
#sds .w{max-width:960px;margin:0 auto;padding:0 max(4vw,16px)}
#sds .top{background:var(--band);color:#fff;padding:28px 0 34px}
#sds h1{font-weight:900;margin:0 0 6px;font-size:clamp(26px,4.6vw,38px);line-height:1.2;color:#fff}
#sds .top p{margin:0;color:#fdf6e6;max-width:44em}
#sds h2{color:var(--ink);font-size:21px;margin:28px 0 10px;line-height:1.35}
#sds .find{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin-top:-18px;box-shadow:0 8px 24px rgba(90,74,31,.10)}
#sds label[for]{font-weight:700;display:block}
#sds input[type=text]{width:100%;font:inherit;font-size:18px;min-height:54px;border:2px solid #b9a06a;border-radius:12px;padding:8px 14px;margin-top:6px;background:#fff;color:var(--ink)}
#sds .hint{font-size:14px;color:var(--sub);margin:6px 0 0}
#sds .or{display:flex;align-items:center;gap:12px;color:var(--sub);font-size:15px;margin:18px 0 10px}#sds .or::before,#sds .or::after{content:"";flex:1;border-top:1px solid var(--line)}
#sds .chips{display:flex;flex-wrap:wrap;gap:8px}
#sds button{font:inherit;cursor:pointer;color:var(--ink)}
#sds .chip{border:1.5px solid var(--line);background:var(--chip);border-radius:999px;padding:8px 16px;min-height:46px}
#sds .chip[aria-pressed=true]{background:var(--band);border-color:var(--band);color:#fff;font-weight:700}
#sds .step{margin-top:16px}#sds .step>b{display:block;margin-bottom:8px}
#sds .kana .chip{min-width:46px;padding:8px 12px;border-radius:10px}
#sds :is(button,input,a):focus-visible{outline:3px solid var(--coral);outline-offset:2px}
#sds .msg{border-radius:12px;padding:12px 16px;margin:16px 0 0}#sds .msg.ok{background:var(--okbg);color:var(--ok)}#sds .msg.am{background:var(--warnbg);color:var(--warn)}
#sds .card{border:2px solid var(--band);border-radius:16px;margin:14px 0 0;overflow:hidden;background:#fff}
#sds .card .cond{background:var(--band);color:#fff;padding:8px 18px;font-weight:700}
#sds .card .in{padding:18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 24px}
#sds .card h3{margin:0;font-size:23px;line-height:1.3}
#sds .tel{font-size:30px;font-weight:700;color:var(--coral)!important;text-decoration:none;line-height:1.3;white-space:nowrap}
#sds dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:10px 0 0}#sds dt{color:var(--sub)}#sds dd{margin:0}
#sds .qrs{display:flex;gap:14px}#sds .qrs figure{margin:0;text-align:center;font-size:14px;color:var(--sub);width:124px}#sds .qrs img{display:block;width:124px;height:124px;border:1px solid var(--line);border-radius:8px;padding:4px;background:#fff}
#sds .btn{display:inline-flex;align-items:center;border:2px solid var(--coral);color:var(--coral);background:#fff;border-radius:12px;padding:8px 18px;min-height:46px;font-weight:700;text-decoration:none}
#sds .win{background:var(--chip);border-radius:14px;padding:14px 18px;margin-top:16px}#sds .win p{margin:0}
#sds .note{font-size:14px;color:var(--sub);line-height:1.75}#sds .note li{margin:4px 0}#sds .note a{color:inherit;overflow-wrap:anywhere}
#sds .warn2{color:var(--warn);font-weight:700}
#sds .mb{margin:12px 0 0}#sds .call{display:none}#sds .wtel{font-weight:700;color:var(--coral)!important;font-size:20px;white-space:nowrap}
#sds .area{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px}#sds .area b{display:block;font-size:14px;color:var(--sub);margin-bottom:4px}#sds .area ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 14px;font-size:13px;line-height:1.6}#sds .area li{margin:0;overflow-wrap:anywhere}
#sds .urls{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px;font-size:15px}#sds .urls p{margin:0 0 8px}#sds .urls b{display:block;font-size:14px;color:var(--sub)}#sds .urls a{color:#1a56b0;overflow-wrap:anywhere}
@media (hover:none) and (pointer:coarse){#sds .tel{display:block;background:var(--coral);color:#fff!important;border-radius:14px;padding:10px 18px 12px;margin:10px 0 0;text-align:center}#sds .call{display:block;font-size:15px;font-weight:400}#sds .wtel{display:inline-flex;align-items:center;min-height:48px}}
@media(max-width:640px){#sds .card .in{grid-template-columns:minmax(0,1fr)}#sds .qrs{justify-content:center}#sds .tel{font-size:28px}}
#sds .mode{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}#sds .mode button{word-break:keep-all;min-height:54px;border:2px solid var(--band);border-radius:12px;background:#fff;color:var(--band);font-weight:700;padding:6px}#sds .mode button[aria-pressed=true]{background:var(--band);color:#fff}
#sds .desc{margin:6px 0 4px;font-size:15px;line-height:1.6}#sds .tags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#sds .tags span{background:var(--chip);border:1px solid var(--line);border-radius:6px;padding:1px 10px;font-size:14px}
#sds .fl{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px}#sds .fl p{margin:0 0 6px}#sds .fl b{font-size:14px;color:var(--sub)}#sds .fl .hint{margin:0}
#sds .split details{margin:10px 0 0;font-size:14px}#sds .split summary{cursor:pointer;min-height:32px;color:var(--sub)}#sds .split details p{margin:4px 0 0}#sds .split .chips{margin-top:10px}
#sds .qrs{align-self:start}#sds .qrs figure{width:104px}#sds .qrs img{width:104px;height:104px}#sds dt{white-space:nowrap}
@media(max-width:820px){#sds .card .in{grid-template-columns:minmax(0,1fr)}#sds .qrs{justify-content:center;gap:8px}#sds .qrs figure{width:min(104px,31%)}#sds .qrs img{width:100%;height:auto;aspect-ratio:1}}

#sds .day{font-size:20px;line-height:1.4}#sds .day small{display:inline-block;font-size:14px;background:#fff;color:var(--band);border-radius:6px;padding:1px 10px;margin-right:10px;vertical-align:2px}#sds .nb{white-space:nowrap}
#sds .ck{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;cursor:pointer;margin-top:12px}#sds .ck input,#sds .kit-print input{width:20px;height:20px;min-height:0;margin:0;padding:0;accent-color:var(--coral);flex:none}
#sds .kit-print{margin:18px 0 0}#sds .kit-print h2{margin:0;font-size:17px;color:#5a4a1f}#sds .kit-print label{font-weight:400}#sds .kit-print .kit-go{background:var(--coral);color:#fff}#sds .kit-print .kit-dl{border-color:var(--coral);color:var(--coral)}
#sds .fav{color:var(--coral);border-color:var(--coral);min-height:46px;border-width:2px;font-size:15px}#sds .fav[aria-pressed=true]{background:var(--coral);color:#fff}#sds .mb{display:flex;flex-wrap:wrap;gap:10px}#sds .fav .w{max-width:none;margin:0;padding:0}#sds :is(.fav,.kit-go,.kit-dl){font-weight:700}
</style>
<div class="top"><div class="w"><h1>仕事の相談窓口・就職フェアをさがす</h1><p>ハローワーク、兵庫県福祉人材センター、市の相談窓口と、これから開かれる就職フェアや面接会をさがせます。</p></div></div>
<div class="w"><div class="find">
<div class="mode" role="group" aria-label="さがすもの"><button type="button" data-m="o" aria-pressed="true">相談窓口</button><button type="button" data-m="e" aria-pressed="false">就職フェア・<wbr>面接会</button></div>
<div id="so"><label for="sq">住所か市町の名前を入れる</label><input id="sq" type="text" autocomplete="off" placeholder="例：尼崎市立花町">
<p class="hint">入れた住所は、この端末の中だけで使います。保存も送信もしません。</p>
<div class="or">または、えらんでさがす</div>
<div class="step"><b>地域</b><div class="chips" id="sr"></div></div>
<div class="step" id="sc2" hidden><b>市町</b><div class="chips" id="sc"></div></div></div>
<div id="se" hidden><div class="step"><b>種類</b><div class="chips" id="st"></div></div><div class="step"><b>地域</b><div class="chips" id="sg"></div></div></div>
<label class="ck"><input type="checkbox" id="sfav"> お気に入り ♥ だけ表示（<span id="sfn">0</span>件）</label>
</div>
${KIT.printPanel(4)}
<div id="sres" aria-live="polite"></div>
<h2>ご利用の前に</h2>
<ul class="note"><li>受付の時間や催しの日時は変わることがあります。出かける前に、必ず電話か公式ページで確かめてください。</li>
<li>各市の窓口は、いまは尼崎市・伊丹市・西宮市・川西市・宝塚市・芦屋市だけをのせています。ほかの市町は、ハローワークと兵庫県福祉人材センターなどを表示します。</li>
<li>就職フェア・面接会は、公的機関が案内しているもののうち、公式ページで確かめたものだけをのせています。すべての催しではありません。終わった催しは自動で消えます。</li>
<li>チラシは、公的機関が公開しているPDFをそのまま開きます。差しかえや掲載の終わりで、開けなくなることがあります。</li>
<li>お気に入りは、この端末のブラウザにだけ保存します。送信はしません。ブラウザの閲覧データを消すと、お気に入りも消えます。</li>
<li>この検索の情報は、AIを使って公開されている資料から集めて整理しています。資料を確かめた日：相談窓口は${D.at}、就職フェア・面接会は${D.ea}</li></ul></div>`;
const $=s=>ROOT.querySelector(s);
const qr=u=>{try{const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(u)));q.make();return q.createDataURL(6,2)}catch(e){return ''}};
const gm=a=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+a);
const tl=t=>'tel:'+t.replace(/-/g,'');
const nz=s=>String(s).normalize('NFKC').replace(/\s/g,'').replace(/[ヶヵケ]/g,'が').replace(/ガ/g,'が').replace(/二(?=ツ)/g,'ニ');
const btns=(l,cur)=>l.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(t)}</button>`).join('');
// 電話・地図・QR・元データの部分は、窓口と催しで同じ
const parts=(name,tel,map,sn,url,fl,id)=>({
 fl:fl?`<div class="fl"><p><b>チラシ：${esc(fl[0])}</b></p><p><a class="btn" href="${esc(fl[1])}" target="_blank" rel="noopener" aria-label="${esc(fl[0])}をPDFで開く">チラシを見る・保存する（PDF）</a></p><p class="hint">開いた画面の保存ボタン（スマホは共有ボタン）で保存できます。</p></div>`:'',
 tel:`<a class="tel" href="${tl(tel)}" aria-label="${esc(name)}に電話をかける ${esc(tel)}"><span class="call">押すと電話をかけます</span>${esc(tel)}</a>`,
 btn:`<p class="mb">${map?`<a class="btn" href="${esc(map)}" target="_blank" rel="noopener">地図をひらく</a>`:''}${KIT.favBtn(id,fv.has(id))}</p>`,
 qrs:`<div class="qrs">${map?`<figure><img src="${qr(map)}" alt="地図のQRコード">地図</figure>`:''}<figure><img src="${qr(tl(tel))}" alt="電話をかけるQRコード">電話をかける</figure><figure><img src="${qr(url)}" alt="元データのページのQRコード">元データ</figure></div>`,
 urls:`<div class="urls"><p><b>元データ：${esc(sn)}</b><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>${map?`<p><b>地図のURL</b><a href="${esc(map)}" target="_blank" rel="noopener">${esc(decodeURIComponent(map))}</a></p>`:''}</div>`});
function office(i,main){const [n,z,a,t,f,h,d,g,sn,u,fl]=D.o[i],p=parts(n,t,gm(a.split(' ')[0]),sn,u,fl,oid(i));
  return `<article class="card">${main?`<div class="cond">${esc(main)}</div>`:''}<div class="in"><div><h3>${esc(n)}</h3><p class="desc">${esc(d)}</p>${p.tel}<dl><dt>場所</dt><dd>${z?'〒'+esc(z)+' ':''}兵庫県${esc(a)}</dd><dt>受付</dt><dd>${h?esc(h)+(/祝日/.test(h)?'':'（祝日・年末年始は休み）'):'電話で確認してください'}</dd>${f?`<dt>FAX</dt><dd>${esc(f)}</dd>`:''}</dl>${p.btn}</div>${p.qrs}${p.fl}${p.urls}</div></article>`}
const wd=s=>{const [y,m,d]=s.split('-').map(Number);return `${y}年${m}月${d}日（${'日月火水木金土'[new Date(y,m-1,d).getDay()]}）`};
const nb=t=>`<span class="nb">${t}</span>`;
const days=(s,x)=>nb(wd(s)+(x?'～':''))+(x?nb(x.slice(0,4)===s.slice(0,4)?wd(x).replace(/^\d+年/,''):wd(x)):'');
const NOFAV='まだありません。「♡ お気に入り」を押したものが、ここに出ます。';
function event(e){const [s,x,tm,n,k,r,v,a,who,rsv,by,t,sn,u,fl]=e,dy=days(s,x),p=parts(by,t,a?gm(a.split(' ')[0]):'',sn,u,fl,eid(e));
  return `<article class="card"><div class="cond day"><small>開催日</small>${dy}</div><div class="in"><div><h3>${esc(n)}</h3><p class="tags">${[...k].map(c=>`<span>${EN[c]}</span>`).join('')}<span>${esc(r)}</span></p><dl><dt>開催日</dt><dd><b>${dy}</b></dd><dt>時間</dt><dd>${esc(tm)}</dd><dt>会場</dt><dd>${esc(v)}${a?'<br>兵庫県'+esc(a):''}</dd><dt>対象</dt><dd>${esc(who)}</dd><dt>予約</dt><dd>${esc(rsv)}</dd><dt>問合せ</dt><dd>${esc(by)}</dd></dl>${p.tel}${p.btn}</div>${p.qrs}${p.fl}${p.urls}</div></article>`}
const S={m:'o',r:'',c:-1,t:'',k:'',g:'',sp:-1,f:false};
let cur=[];
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const live=D.e.filter(e=>(e[1]||e[0])>=today).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
const favL=()=>S.m==='e'?live.filter(e=>fv.has(eid(e))):D.o.map((o,i)=>i).filter(i=>fv.has(oid(i)));
function counts(){const n=favL().length;$('#sfn').textContent=n;KIT.panelCounts(ROOT,{all:S.m==='e'?live.length:D.o.length,fav:n,shown:cur.length})}
function draw(){paint();$('#sres')[S.m==='e'?'before':'after']($('.kit-print'));$('#sfav').checked=S.f;counts()}
function paint(){
  cur=[];
  ROOT.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===S.m)));
  $('#so').hidden=S.m!=='o';$('#se').hidden=S.m!=='e';
  $('#sr').innerHTML=btns(RG.map(r=>[r,r]),S.r);$('#sc2').hidden=!S.r;
  $('#sc').innerHTML=btns(D.z.map((z,i)=>[i,z]).filter(([i,z])=>z[0]===S.r).map(([i,z])=>[i,z[1]]),S.c);
  $('#st').innerHTML=btns(ET.filter(([k])=>!k||live.some(e=>e[4].includes(k))),S.k);
  $('#sg').innerHTML=btns([['','すべて'],...[...new Set(live.map(e=>e[5]))].map(r=>[r,r])],S.g);
  if(S.m==='e'){const l=live.filter(e=>(!S.k||e[4].includes(S.k))&&(!S.g||e[5]===S.g)&&(!S.f||fv.has(eid(e))));cur=l;
    $('#sres').innerHTML=`<h2>${S.f?'お気に入りの催し':'これから開かれる催し'} ${l.length}件</h2>${l.length?l.map(event).join(''):`<p class="msg am">${S.f?NOFAV:'当てはまる催しは、いまはありません。'}</p>`}`;return}
  if(S.f){cur=favL();$('#sres').innerHTML=`<h2>お気に入りの相談窓口 ${cur.length}件</h2>${cur.length?cur.map(i=>office(i,'')).join(''):`<p class="msg am">${NOFAV}</p>`}`;return}
  if(S.c<0){$('#sres').innerHTML='';return}
  const z=D.z[S.c],sp=z[4][0];let hw=z[2],ex=z[3];
  const swap=()=>{hw=sp[1];ex=[...sp[2],...ex.filter(i=>!D.o[i][7].includes('gk'))]};
  if(sp&&S.sp===1)swap();
  // 介護・福祉の専門窓口 → 市の窓口 → 担当のハローワーク → ほか
  const fu=D.o.findIndex(o=>o[0]==='兵庫県福祉人材センター'),rank=i=>i===hw?0:D.o[i][7].includes('k')?1:D.o[i][7].includes('c')?2:3;
  let l=[hw,...ex,fu].filter((i,n,a)=>a.indexOf(i)===n).sort((a,b)=>rank(a)-rank(b));
  const has=TG.filter(([k])=>!k||l.some(i=>D.o[i][7].includes(k)));if(!has.some(([k])=>k===S.t))S.t='';
  const m=l.filter(i=>!S.t||D.o[i][7].includes(S.t));cur=m;
  $('#sres').innerHTML=`<h2>${esc(z[1])}の相談窓口</h2>${sp?`<div class="split"><p class="msg am">${esc(z[1])}は、町によって担当のハローワークが分かれます。</p><div class="chips" id="sx">${btns([[0,D.o[z[2]][0]+'の区域'],[1,D.o[sp[1]][0]+'の区域']],S.sp===1?1:0)}</div><details><summary>${esc(D.o[sp[1]][0])}の区域になる町</summary><p>${esc(sp[0].join('、'))}</p></details></div>`:''}<div class="step"><b>しぼりこむ</b><div class="chips" id="sf">${btns(has,S.t)}</div></div>${m.map(i=>office(i,i===hw?'担当のハローワーク':D.o[i][7].includes('k')?'介護・福祉の仕事の相談':'')).join('')}`;
}
const on=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v,box=e.currentTarget.id;fn(v);draw();$('#'+box+` [data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})});
ROOT.querySelector('.mode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.m=b.dataset.m;draw()}});
on('#sr',v=>{$('#sq').value='';Object.assign(S,{r:v,c:-1,t:'',sp:-1,f:false})});on('#sc',v=>{$('#sq').value='';Object.assign(S,{c:+v,t:'',sp:-1,f:false})});
on('#st',v=>S.k=v);on('#sg',v=>S.g=v);
$('#sfav').addEventListener('change',e=>{S.f=e.target.checked;draw()});
$('#sres').addEventListener('click',e=>{const h=e.target.closest('[data-fav]');if(h){const on=fv.toggle(h.dataset.fav);KIT.setFav(h,on);if(S.f&&!on)draw();else counts();return}const b=e.target.closest('.chip');if(!b)return;const box=b.parentElement.id,v=b.dataset.v;if(box==='sf')S.t=v;else if(box==='sx')S.sp=+v;else return;draw();$('#'+box+` [data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})});
// ---------- 印刷・PDF（A4に4件） ----------
const row=(t,v)=>v?`<div class="r"><b>${t}</b>${esc(v)}</div>`:'';
const qrl=(a,t,u,fl)=>[...(a?[['地図',gm(a.split(' ')[0])]]:[]),['電話をかける',tl(t)],['元データ',u],...(fl?[['チラシ',fl[1]]]:[])];
function cellO({i}){const [n,z,a,t,f,h,d,g,sn,u,fl]=D.o[i];
  return `<div class="t">${esc(n)}</div><div class="hl">電話 ${esc(t)}</div>${row('場所',(z?'〒'+z+' ':'')+'兵庫県'+a)}${row('受付',h||'電話で確認してください')}${row('FAX',f)}${row('内容',d)}${KIT.cellQrs(qrl(a,t,u,fl),esc(sn)+'<br>'+esc(u))}`}
function cellE(e){const [s,x,tm,n,k,r,v,a,who,rsv,by,t,sn,u,fl]=e;
  return `<div class="tg">${[...k].map(c=>`<span>${EN[c]}</span>`).join('')}<span>${esc(r)}</span></div><div class="t">${esc(n)}</div><div class="hl">開催日 ${days(s,x)}</div>${row('時間',tm)}${row('会場',v+(a?'　兵庫県'+a:''))}${row('対象',who)}${row('予約',rsv)}${row('問合せ',by+'　'+t)}${KIT.cellQrs(qrl(a,t,u,fl),esc(sn)+'<br>'+esc(u))}`}
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(b=>b.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown',E=S.m==='e',t=E?'就職フェア・面接会':'仕事の相談窓口';
  KIT.openPrint({dl:b.classList.contains('kit-dl'),items:m==='all'?(E?live:D.o.map((o,i)=>({i}))):(l=>E?l:l.map(i=>({i})))(m==='fav'?favL():cur),cell:E?cellE:cellO,per:4,label:t+'・'+{all:'すべて',fav:'お気に入りのみ',shown:'いま表示しているもの'}[m],title:t+'（兵庫県内）',file:E?'就職フェア・面接会':'仕事の相談窓口',note:'出かける前に電話か公式ページで確かめてください'})}));
function typed(){
  let q=nz($('#sq').value).replace(/^〒?\d{3}-?\d{4}/,'').replace(/^兵庫県/,'');S.t='';S.sp=-1;S.f=false;
  if(!q){S.r='';S.c=-1;draw();return}
  let c=-1,rest='';
  // 長い名前から順に。「神戸市」を省いた区の名前、「市・町」を省いた名前でもよい
  const L=D.z.map((z,i)=>[i,nz(z[1])]).flatMap(([i,n])=>[[i,n],...(n.startsWith('神戸市')?[[i,n.slice(3)]]:[])]).sort((a,b)=>b[1].length-a[1].length);
  for(const [i,n] of L){const p=q.indexOf(n);if(p===0||p>0&&/^.{1,3}郡$/.test(q.slice(0,p))){c=i;rest=q.slice(p+n.length);break}}
  if(c<0){const m=L.filter(([i,n])=>q.length>=2&&n.replace(/[市町]$/,'')===q);if(m.length===1)c=m[0][0]}
  S.c=c;S.r=c<0?'':D.z[c][0];
  if(c>=0&&D.z[c][4][0]&&rest)S.sp=D.z[c][4][0][0].some(t=>rest.replace(/^大字/,'').startsWith(nz(t)))?1:0;
  if(c<0&&q.startsWith('神戸市'))S.r='神戸';
  draw();if(c<0&&q.length>=2)$('#sres').innerHTML=q.startsWith('神戸市')?'<p class="msg am">神戸市は、区の名前まで入れるか、上からえらんでください。</p>':'<p class="msg am">見つかりませんでした。市町の名前から入れるか、上からえらんでください。兵庫県内だけに対応しています。</p>';
}
let comp=false;const sq=$('#sq');sq.addEventListener('compositionstart',()=>comp=true);sq.addEventListener('compositionend',()=>{comp=false;typed()});sq.addEventListener('input',()=>{if(!comp)typed()});
draw();
})();
