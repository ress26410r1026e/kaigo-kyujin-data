/* 地域包括支援センターの担当検索（住所から探す）
   ページに <div id="hks"></div> と、このファイルを読み込む <script> を置いて使います。
   入力した住所は端末の中だけで使い、保存も送信もしません。 */
(function(){
const ROOT=document.getElementById('hks');if(!ROOT)return;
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

const D={"at":"2026年12月26日","cities":["尼崎市","伊丹市","西宮市","川西市","宝塚市","芦屋市"],"win":{"尼崎市":["06-6375-5639","尼崎市コールセンター"],"伊丹市":["072-783-1234","市役所代表"],"西宮市":["0798-35-3133","高齢介護課（介護認定）"],"川西市":["072-740-1148","介護保険課"],"宝塚市":["0797-71-1141","市役所代表"],"芦屋市":["0797-31-2121","市役所代表"]},"src":{"尼崎市":[["尼崎市「地域包括支援センター」（地区ごとに2018年9月～2026年7月更新）","https://www.city.amagasaki.hyogo.jp/kurashi/koreisya/sisetu/061sisetu02/index.html"]],"伊丹市":[["伊丹市「住所地別の担当地域包括支援センター」（2024年4月）","https://www.city.itami.lg.jp/material/files/group/32/juusyobetutiikihoukatu.pdf"]],"西宮市":[["西宮市「高齢者あんしん窓口の担当地域」（2026年10月30日更新）","https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu-chobetsu.html"]],"川西市":[["川西市「地域包括支援センターの担当地域」（2024年7月30日更新）","https://www.city.kawanishi.hyogo.jp/kurashi/fukushi_kaigo/1017467/1017468/kaigohokenmado/zaikaihoukatutantoutiiki.html"]],"宝塚市":[["宝塚市「令和8年度ガイドブック」（2026年4月）","https://www.city.takarazuka.hyogo.jp/_res/projects/default_project/_page_/001/046/458/r8gaidobukku.pdf"]],"芦屋市":[["芦屋市「高齢者生活支援センター」案内（2024年10月）","https://www.city.ashiya.lg.jp/kaigo/documents/houkatutirasi.pdf"]]},"c":[["尼崎市","中央東地域包括支援センター","660-0824","東本町4丁目103-11","06-4868-8300","06-4868-8303","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000773.html"],["大高洲町","開明町","神田北通1～6丁目","神田中通1～6丁目","神田南通1～3丁目","北城内","北大物町","北初島町","玄番北之町","玄番南之町","汐町","昭和通1～7丁目","昭和南通3～7丁目","建家町","大物町1丁目4番12～31号・5～19番・2丁目","築地","寺町","中在家町","西海岸町","西桜木町","西高洲町","西大物町","西本町","西本町北通","西松島町","西御園町","西向島町","東海岸町","東桜木町","東高洲町","東大物町（1丁目1番街区を除く）","東難波町5丁目","東初島町","東浜町","東本町","東松島町","東御園町","東向島西之町","東向島東之町","船出","御園町","南城内","南竹谷町","南初島町"]],["尼崎市","中央西地域包括支援センター","660-0884","神田中通9丁目291","06-6430-5615","06-6430-7720","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000772.html"],["神田北通7～9丁目","神田中通7～9丁目","神田南通4～6丁目","北竹谷町","昭和通8～9丁目","昭和南通8～9丁目","竹谷町","西難波町","東難波町1～4丁目","扶桑町","宮内町","蓬川荘園"]],["尼崎市","小田南地域包括支援センター","660-0806","金楽寺町2丁目7-7","06-6488-0180","06-6488-0190","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000775.html"],["今福","梶ケ島","金楽寺町","杭瀬北新町","杭瀬寺島","杭瀬本町","杭瀬南新町","大物町1丁目1～3番・4番1～11号","長洲中通","長洲西通","長洲東通","長洲本通","西長洲町","東大物町1丁目1番街区"]],["尼崎市","小田北地域包括支援センター","661-0976","潮江1丁目15-2","06-6498-5111","","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000774.html"],["神崎町","久々知","久々知西町","潮江","下坂部1～3丁目・4丁目1～10番・14番","常光寺","善法寺町","高田町","次屋","西川","額田町","浜","名神町3丁目","弥生ケ丘町"]],["尼崎市","大庄南地域包括支援センター","660-0077","大庄西町4丁目3-9","06-6417-0125","06-4950-4715","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000777.html"],["扇町","大島","大庄中通","大庄西町","大浜町","末広町","鶴町","道意町","中浜町","西","平左衛門町","又兵衛","丸島町","武庫川町","元浜町"]],["尼崎市","大庄北地域包括支援センター","660-0071","崇徳院2丁目159 KマンションJIN2 1階","06-6430-0511","06-6430-0512","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000776.html"],["稲葉荘","稲葉元町","大庄川田町","大庄北","琴浦町","水明町","崇徳院","菜切山町","西立花町2丁目14番・20～27番・33～35番・3丁目12～14番・17～20番・4～5丁目","浜田町","蓬川町"]],["尼崎市","立花南地域包括支援センター","661-0024","三反田町3丁目3-16","06-6428-7112","06-6423-0130","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000779.html"],["大西町","尾浜町","栗山町","三反田町","立花町1～2丁目・3丁目1～9番・4丁目","七松町","西立花町1丁目・2丁目1～13番・15～19番・28～32番・3丁目1～11番・15～16番","東七松町","水堂町1～2丁目・4丁目11番1～4号・18～26号","南塚口町5丁目13～17番・6丁目10番・7丁目","南七松町","名神町1～2丁目"]],["尼崎市","立花北地域包括支援センター","661-0003","富松町2丁目27-22","06-6480-7553","06-6480-7554","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000778.html"],["上ノ島町","立花町3丁目10～37番","塚口町","塚口本町1～7丁目","富松町","水堂町3丁目","南塚口町8丁目","南武庫之荘2～3丁目","武庫之荘東2丁目","武庫之荘本町3丁目1～14番"]],["尼崎市","武庫東地域包括支援センター","661-0033","南武庫之荘1丁目25-18","06-4962-5308","06-4962-5309","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000780.html"],["水堂町4丁目（11番は5～17号のみ）","南武庫之荘1丁目・4～5丁目","武庫之荘","武庫之荘西","武庫之荘東1丁目","武庫之荘本町1～2丁目・3丁目15～26番"]],["尼崎市","武庫西地域包括支援センター","661-0043","武庫元町1丁目26-3","06-6438-3955","06-6438-3956","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000781.html"],["常松","常吉","西昆陽","南武庫之荘6～12丁目","武庫町","武庫元町","武庫豊町","武庫の里"]],["尼崎市","園田南地域包括支援センター","661-0972","小中島2丁目10-20","06-6494-8087","06-6494-8086","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000783.html"],["上坂部","瓦宮","口田中","小中島","下坂部4丁目11～13番","戸ノ内","戸ノ内町","若王寺","東園田町8～9丁目","東塚口町","御園","南塚口町1～4丁目・5丁目1～12番・6丁目1～9番"]],["尼崎市","園田北地域包括支援センター","661-0951","田能5丁目10-25","06-6498-0826","06-6498-0909","",[1,"https://www.city.amagasaki.hyogo.jp/map/1000378/1000411/1000782.html"],["猪名寺","食満","椎堂","田能","塚口本町8丁目","東園田町1～7丁目","南清水"]],["西宮市","西宮市高齢者あんしん窓口 安井","662-0856","城ケ堀町1番39号","0798-37-1870","0798-56-9350","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856596/CDservice02_d.htm"],["相生町","江上町","大井手町","大谷町","御茶家所町","霞町","神垣町","菊谷町","木津山町","久出ケ谷町","雲井町","郷免町","越水町","寿町","桜谷町","清水町","城ヶ堀町","城山","末広町","高塚町","千歳町","津田町","常磐町","殿山町","中須佐町1～8番","中前田町","南郷町","西田町","羽衣町","櫨塚町","平松町","深谷町","分銅町","松生町","松ケ丘町","松園町","満池谷町","室川町","安井町","柳本町","若松町"]],["西宮市","西宮市高齢者あんしん窓口 今津南","663-8223","今津巽町7番10号","0798-32-1702","0798-32-1703","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["朝凪町","池田町","石在町","今津大東町","今津久寿川町","今津社前町","今津巽町","今津出在家町","今津西浜町","今津二葉町","今津真砂町","今津水波町","今津港町","甲子園網引町","甲子園洲鳥町","甲子園高潮町","染殿町","津門川町","津門住江町","浜松原町","東浜町","東町","松原町","用海町","与古道町"]],["西宮市","西宮市高齢者あんしん窓口 小松","663-8126","小松北町2丁目8番1号","0798-45-7810","0798-31-3330","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856595/CDservice02_d.htm"],["上鳴尾町","学文殿町","甲子園一～六番町","小曽根町","小松北町","小松町","小松西町","小松東町","小松南町","里中町","花園町","若草町"]],["西宮市","西宮市高齢者あんしん窓口 高須","663-8141","高須町1丁目1番2-220号 メルカードむこがわ2階","0798-44-4505","0798-48-6116","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["上田中町","上田西町","上田東町","笠屋町","高須町","鳴尾浜","東鳴尾町"]],["西宮市","西宮市高齢者あんしん窓口 浜甲子園","663-8143","枝川町17番40号","0798-42-3530","0798-43-6180","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["池開町","枝川町","甲子園七～九番町","甲子園町","甲子園浜","鳴尾町","浜甲子園","古川町","南甲子園","武庫川町"]],["西宮市","西宮市高齢者あんしん窓口 上甲子園","663-8114","上甲子園5丁目7番21号","0798-38-6031","0798-38-6162","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856597/CDservice02_d.htm"],["今津曙町","今津上野町","今津野田町","今津山中町","上甲子園","甲子園浦風町","甲子園口","甲子園砂田町","甲子園浜田町","甲子園春風町","甲子園三保町","甲子園六石町","津門綾羽町","津門飯田町","津門稲荷町","津門大箇町","津門大塚町","津門呉羽町","津門西口町","津門仁辺町","津門宝津町","戸崎町"]],["西宮市","西宮市高齢者あんしん窓口 深津","662-0842","芦原町1番20号","0798-64-0050","0798-64-0058","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["青木町","芦原町","大屋町","瓦林町","熊野町","甲子園口北町","西福町","神祇官町","神明町","高畑町","高松町","田代町","天道町","中島町","須佐町9番","中殿町","平木町","深津町","二見町","松並町","松山町","南昭和町3番以外","森下町","両度町"]],["西宮市","西宮市高齢者あんしん窓口 瓦木","663-8014","林田町7番17号","0798-68-2702","0798-68-2724","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856598/CDservice02_d.htm"],["愛宕山","荒木町","大畑町","大森町","岡田山1～3番","上之町","河原町","北口町","北昭和町","甲風園","大社町1・2・7～10・13番","高木西町","高木東町","高座町","堤町","長田町","中屋町","能登町","野間町","林田町","日野町","広田町","伏原町","丸橋町","南昭和町3番","薬師町"]],["西宮市","西宮市高齢者あんしん窓口 甲山","662-0074","石刎町19番13号","0798-71-9904","0798-73-8475","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["石刎町","老松町","奥畑","甲山町","神園町","柏堂町","柏堂西町","神原","北名次町","北山町","苦楽園一～六番町","結善町","剣谷町","甲陽園山王町","甲陽園西山町","甲陽園東山町","甲陽園日之出町","甲陽園本庄町","甲陽園目神山町","甲陽園若江町","甑岩町","越水字社家郷山","桜町","五月ケ丘","獅子ヶ口町","鷲林寺","鷲林寺字剣谷","鷲林寺町","鷲林寺南町","新甲陽町","角石町","大社町3～6番・11・12番","名次町","西平町","毘沙門町","樋之池町","豊楽町","松風町","美作町","南越木岩町","湯元町","六軒町"]],["西宮市","西宮市高齢者あんしん窓口 甲武","663-8006","段上町6丁目24番1号","0798-54-8883","0798-54-8870","月～土 9:00～17:00",[1,"https://shotokuen.or.jp/project/korei/nishinomiya6.php"],["一里山町","大島町","上大市3～5丁目","甲東園1・2丁目","田近野町","段上町","仁川町1・2丁目","樋ノ口町"]],["西宮市","西宮市高齢者あんしん窓口 甲東","662-0813","上甲東園2丁目11番60号","0798-57-5280","0798-54-8788","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856594/CDservice02_d.htm"],["一ヶ谷町","上ヶ原一～十番町","上ヶ原山田町","上ヶ原山手町","岡田山4～7番","上大市1・2丁目","上甲東園","神呪町","甲東園3丁目","下大市西町","下大市東町","松籟荘","仁川五ヶ山町","仁川町3～6丁目","仁川百合野町","門前町","門戸岡田町","門戸荘","門戸西町","門戸東町","若山町"]],["西宮市","西宮市高齢者あんしん窓口 塩瀬","669-1146","名塩さくら台2丁目44","0797-63-3320","0797-63-3211","月～土 9:00～17:00",[1,"https://www.care-net.biz/28/jininkai/rs01.php"],["青葉台","清瀬台","国見台","塩瀬町名塩","塩瀬町生瀬","名塩","名塩赤坂","名塩ガーデン","名塩木之元","名塩さくら台","名塩山荘","名塩新町","名塩茶園町","名塩東久保","名塩平成台","名塩南台","名塩美山","生瀬高台","生瀬町","生瀬東町","生瀬武庫川町","花の峯","東山台","宝生ヶ丘"]],["西宮市","西宮市高齢者あんしん窓口 浜脇","662-0927","久保町14番12号","0798-35-2440","0798-35-2441","月～土 9:00～17:00",[1,"https://www.nishinomiya-fukushi.jp/nishinomiyaf/AB0522856593/CDservice02_d.htm"],["荒戎町","泉町","市庭町","今在家町","大浜町","神楽町","上葭原町","川添町","川西町","川東町","久保町","鞍掛町","産所町","下葭原町","社家町","建石町","田中町","戸田町","中浜町","中葭原町","西波止町","馬場町","浜町","浜脇町","堀切町","本町","前浜町","松下町","宮西町","宮前町","屋敷町","弓場町","六湛寺町","和上町"]],["西宮市","西宮市高齢者あんしん窓口 山口","651-1421","山口町上山口4丁目26番14号","078-903-0525","078-903-0572","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["北六甲台","すみれ台","山口町上山口","山口町金仙寺","山口町香花園","山口町下山口","山口町中野","山口町名来","山口町阪神流通センター","山口町船坂"]],["西宮市","西宮市高齢者あんしん窓口 西宮浜","662-0934","西宮浜3丁目7番7号","0798-32-6064","0798-32-6062","月～土 9:00～17:00",[3,"https://www.nishi.or.jp/kenko/koreishafukushi/sodammadoguchi/hokatsu.html"],["西宮浜"]],["芦屋市","西山手高齢者生活支援センター","659-0083","西山町2-6","0797-25-7681","0797-25-7687","",[3,"https://www.city.ashiya.lg.jp/kaigo/soudan.html"],["剣谷","奥山","奥池町","奥池南町","山手町","山芦屋町","東芦屋町","西山町","三条町","月若町","西芦屋町","大原町","船戸町","松ノ内町","業平町","上宮川町","三条南町","前田町","清水町"]],["芦屋市","東山手高齢者生活支援センター","659-0012","朝日ヶ丘町6-9","0797-32-7552","0797-22-0339","",[1,"https://shotokuen.or.jp/project/korei/ashiya7.php"],["六麓荘町","岩園町","楠町","翠ヶ丘町","親王塚町","朝日ヶ丘町","東山町"]],["芦屋市","精道高齢者生活支援センター","659-0054","呉川町14-9","0797-34-6711","0797-31-0674","",[3,"https://www.city.ashiya.lg.jp/kaigo/soudan.html"],["茶屋之町","大桝町","公光町","川西町","津知町","竹園町","精道町","浜芦屋町","伊勢町","松浜町","平田北町","平田町","打出小槌町","宮塚町","若宮町","宮川町","浜町","西蔵町","呉川町"]],["芦屋市","潮見高齢者生活支援センター","659-0043","潮見町31-1","0797-34-4165","0797-31-3714","",[3,"https://www.city.ashiya.lg.jp/kaigo/soudan.html"],["若葉町","緑町","潮見町","陽光町","海洋町","南浜町","涼風町"]],["芦屋市","打出浜高齢者生活支援センター","659-0033","高浜町6-1","0797-34-5001","0797-34-5002","",[3,"https://www.city.ashiya.lg.jp/kaigo/soudan.html"],["春日町","打出町","南宮町","大東町","高浜町","新浜町","浜風町"]],["伊丹市","天神川・荻野地域包括支援センター","664-0001","荒牧5丁目16-27 伊丹荒牧デイサービスセンター内","072-777-7002","072-777-7006","月～金",[2,"https://jigyoudan-itami-hyogo.jp/facility/f02/detail/","https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["荒牧","荒牧南","大野","荻野","荻野西2丁目","北野","鴻池7丁目","東野"]],["伊丹市","伊丹・摂陽地域包括支援センター","664-0857","行基町1丁目98 サテライト型看護小規模多機能型居宅介護さくら内","072-775-2776","072-775-3010","月～金",[2,"https://jigyoudan-itami-hyogo.jp/facility/f02/detail/","https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["北河原1丁目～2丁目","北河原3丁目1番、2番","北河原4丁目～5丁目","北河原字全域","北本町1丁目～2丁目","北本町3丁目（200番地～241番地を除く）","行基町1丁目～2丁目（96番地、97番地、117番地～119番地を除く）","昆陽泉町","昆陽東3丁目2番","昆陽東4丁目～6丁目","昆陽南1丁目～3丁目、4丁目（7番57号1、2を除く）","桜ケ丘","清水","中央","寺本東1丁目1番7号～12号","西台","藤ノ木2丁目～3丁目","船原","堀池","美鈴町3丁目～5丁目","宮ノ前"]],["伊丹市","稲野・鴻池地域包括支援センター","664-0015","広畑3丁目1 いたみいきいきプラザ3階","072-780-1733","072-784-9937","月～金",[2,"https://jigyoudan-itami-hyogo.jp/facility/f02/detail/","https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["荻野西1丁目","鴻池1丁目～2丁目（8番～12番を除く。8番3号を含む）","鴻池3丁目～6丁目","昆陽1丁目～7丁目","昆陽8丁目（44番地～47番地、49番地1、2、50番地～70番地、85番地を除く）","昆陽池","昆陽北1丁目1番～4番","昆陽北2丁目","昆陽東1丁目～2丁目","昆陽東3丁目（2番を除く）","千僧","中野東1丁目1番地～106番地、245番地～259番地、272番地～298番地、303番地","中野東2丁目1番地～98番地、196番地～202番地、206番地、218番地～228番地、376番地、377番地、400番地","松ケ丘","瑞原"]],["伊丹市","笹原・鈴原地域包括支援センター","664-0865","南野2丁目3-25 ラスタホール内","072-773-6223","072-773-6625","月～金",[2,"https://jigyoudan-itami-hyogo.jp/facility/f02/detail/","https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["安堂寺町","梅ノ木7丁目","行基町2丁目96番地～97番地、117番地～119番地","行基町3丁目～4丁目","車塚","御願塚6丁目～7丁目","鈴原町","野間","美鈴町1丁目～2丁目","南鈴原","南野2丁目～6丁目","南野北"]],["伊丹市","花里・昆陽里地域包括支援センター","664-0026","寺本6丁目150 特別養護老人ホーム伸幸苑内","072-767-9939","072-778-5528","月～金",[3,"https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["池尻1丁目（390番地～397番地、586番地～589番地を除く）","池尻5丁目1番地～24番地","奥畑","昆陽8丁目44番地～47番地、49番地1、2、50番地～70番地、85番地","昆陽北1丁目5番～7番","昆陽南4丁目7番57号1、2","昆陽南5丁目","寺本1丁目～6丁目","寺本東1丁目（1番7号～12号を除く）","寺本東2丁目","野間北","山田"]],["伊丹市","神津・有岡地域包括支援センター","664-0842","森本1丁目8-19 特別養護老人ホーム協同の苑ケイ・メゾンときめき内","072-777-8055","072-777-1067","月～金",[3,"https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["天津","伊丹","岩屋","小阪田","口酒井","桑津","中村","西桑津","東有岡","東桑津","藤ノ木1丁目","南町3丁目","南町4丁目8番","南本町1丁目～2丁目","南本町3丁目1番1号～7号、24号、3番、4番","南本町4丁目3番、4番","南本町5丁目3番、4番","南本町6丁目3番、4番","南本町7丁目2番、3番","森本"]],["伊丹市","緑丘・瑞穂地域包括支援センター","664-0891","北園1丁目19-1 在宅複合型施設ぐろ～りあ内","072-777-3652","072-777-0704","月～金",[3,"https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["鋳物師","大鹿","春日丘","北伊丹","北河原3丁目3番、4番","北河原6丁目","北園","北本町3丁目200番地～241番地","下河原","高台","広畑","瑞ケ丘","瑞穂町","緑ケ丘"]],["伊丹市","桜台・池尻地域包括支援センター","664-0023","中野西1丁目18 特別養護老人ホームあそか苑内","072-744-1475","072-784-5155","月～金",[3,"https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["池尻1丁目390番地～397番地","池尻1丁目586番地～589番地","池尻2丁目～4丁目","池尻5丁目（1番地～24番地を除く）","池尻6丁目～7丁目","鴻池2丁目8番～12番（8番3号を除く）","中野北","中野西","中野東1丁目（1番地～106番地、245番地～259番地、272番地～298番地、302番地を除く）","中野東2丁目（1番地～98番地、196番地～202番地、206番地、218番地～228番地、376番地、377番地、400番地を除く）","中野東3丁目","西野"]],["伊丹市","南地域包括支援センター","664-0851","中央4丁目5-6 特別養護老人ホームオアシス千歳内","072-771-8566","072-771-3200","月～金",[3,"https://www.city.itami.lg.jp/SOSIKI/KENKOFUKUSHI/KAIGO/1438055928102.html"],["稲野町","梅ノ木1丁目～6丁目","柏木町","御願塚1丁目～5丁目","御願塚8丁目","平松","南町1丁目～2丁目","南町4丁目1番～7番","南野1丁目","南本町3丁目1番10号～20号、2番","南本町4丁目1番、2番","南本町5丁目1番、2番","南本町6丁目1番、2番","南本町7丁目1番","若菱町"]],["宝塚市","小林地域包括支援センター","665-0034","光明町10-24","0797-74-3863","0797-74-3922","",[2,"https://t.shakyo.org/soudan/koureisha/soudanshien","https://www.city.takarazuka.hyogo.jp/1060682/1060704/1049450/1053174/1000636.html"],["伊孑志4丁目2～7","大吹町","小林","鹿塩","亀井町","光明町","御所の前町","駒の町","新明和町","末成町","大成町","高司","高松町","谷口町","塔の町","東洋町","中野町","仁川旭ガ丘","仁川うぐいす台","仁川北","仁川台","仁川高台","仁川高丸","仁川団地","仁川月見ガ丘","仁川宮西町","仁川清風台","福井町","美幸町","大字鹿塩"]],["宝塚市","逆瀬川地域包括支援センター","665-0021","中州1丁目9-16","0797-76-2830","0797-77-3461","",[1,"https://www.seirei.or.jp/hq/facility/houkatsu/sakasegawa/"],["青葉台","伊孑志（4丁目2～7を除く）","梅野町","逆瀬川","逆瀬台","寿楽荘","末広町","千種","長寿ガ丘","月見山","中州","野上","光ガ丘","宝松苑","宝梅","南口","武庫山","紅葉ガ丘","社町","ゆずり葉台","湯本町","大字伊孑志","大字小林","大字蔵人"]],["宝塚市","御殿山地域包括支援センター","665-0841","御殿山2丁目31-17","0797-83-1336","0797-83-1337","",[2,"https://takarazuka-fukushi.or.jp/contract/comprehensive","https://www.city.takarazuka.hyogo.jp/1060682/1060704/1049450/1053174/1000636.html"],["旭町1丁目","泉ガ丘","川面","清荒神","御殿山","栄町","桜ガ丘","すみれガ丘","中山荘園","中山寺3丁目4～6","米谷（1丁目13～14、21～40を除く）","宮の町","武庫川町","売布","売布ガ丘","売布きよしガ丘","売布東の町","売布山手町","売布自由ガ丘","切畑字長尾山11～13番地","大字川面","大字米谷"]],["宝塚市","小浜地域包括支援センター","665-0827","小浜4丁目5-6","0797-86-3707","0797-83-1123","",[2,"https://takarazuka-fukushi.or.jp/contract/comprehensive","https://www.city.takarazuka.hyogo.jp/1060682/1060704/1049450/1053174/1000636.html"],["安倉北","安倉中","安倉西","安倉南","旭町2～3丁目","泉町","今里町","金井町","向月町","寿町","小浜","鶴の荘","星の荘","米谷1丁目（13～14、21～40）","三笠町","美座","弥生町"]],["宝塚市","長尾地域包括支援センター","665-0881","山本東2丁目8-20","0797-80-2941","0797-80-4110","",[3,"https://www.city.takarazuka.hyogo.jp/1060682/1060704/1049450/1053174/1000636.html"],["中筋","中筋山手（7丁目4～20を除く）","中山寺（3丁目4～6を除く）","平井","南ひばりガ丘","山本中","山本西","山本野里","山本東","山本丸橋","山本南","長尾町","口谷西","口谷東","切畑字長尾山4番地"]],["宝塚市","花屋敷地域包括支援センター","665-0808","切畑字長尾山5-321","072-740-3555","072-740-5087","",[1,"https://www.seirei.or.jp/elderlyhome/hanayashiki/elderly/community/index.html"],["長尾台","中山桜台","中山五月台","中山台","花屋敷荘園","花屋敷つつじガ丘","花屋敷松ガ丘","花屋敷緑ガ丘","雲雀丘","雲雀丘山手","平井山荘","ふじガ丘","山手台西","山手台東","山本台","中筋山手7丁目4～20","中筋字長尾山9番地","切畑字長尾山（1～3、5～8、10、17番地）"]],["宝塚市","西谷地域包括支援センター","669-1211","大原野字南穴虫1-253","0797-83-5080","0797-91-1300","",[1,"https://www.yoneda-hospital.com/takaraduka/houkatsu/"],["上佐曽利","下佐曽利","香合新田","長谷","芝辻新田","大原野","波豆","境野","玉瀬","切畑","切畑字長尾山（1～8、10～13、17番地を除く）"]],["川西市","東谷地域包括支援センター","666-0152","丸山台3丁目5-6","072-790-4055","072-790-4172","平日 8:45～17:30",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112380"],["国崎","黒川","下財町","笹部1～3丁目","笹部","大和東1～5丁目","大和西1～5丁目","長尾町","西畦野","西畦野1～2丁目","一庫","一庫1～3丁目","東畦野1～6丁目","東畦野山手1～2丁目","東畦野","丸山台1～3丁目","見野1～3丁目","緑が丘1～2丁目","美山台1～3丁目","山原1～2丁目","山原","山下町","山下","横路"]],["川西市","川西南地域包括支援センター","666-0025","加茂3丁目13-26","072-755-3315","072-755-1314","平日 8:45～17:30",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112340"],["加茂1～6丁目","久代1～6丁目","栄根2丁目（1～6番除く）","下加茂1～2丁目","東久代1～2丁目","南花屋敷1～4丁目"]],["川西市","清和台地域包括支援センター","666-0142","清和台東2丁目4-32","072-799-6800","072-799-6232","平日 9:00～18:00",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112352"],["赤松","石道","芋生","けやき坂1～5丁目","清和台東1～5丁目","清和台西1～5丁目","多田院（多田院字滝ヶ原・駒塚・井戸ヶ上）","多田院2丁目5番","虫生","柳谷","若宮"]],["川西市","明峰地域包括支援センター","666-0138","西多田字平井田筋5","072-793-2703","072-793-0635","平日 9:00～17:30",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112391"],["鴬台1～2丁目","鴬が丘","錦松台","滝山町8番","西多田1丁目1番・2番","西多田字上平井田・南野山・湯山裏","萩原2～3丁目","萩原台東1～2丁目","萩原台西1～3丁目","南野坂1～2丁目","湯山台1～2丁目"]],["川西市","多田地域包括支援センター","666-0121","平野2丁目11-5","072-790-1301","072-790-1303","平日 8:30～17:00",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112300"],["新田1～3丁目","新田","多田院1～2丁目","多田院（多田院字滝ヶ原・駒塚・井戸ヶ上を除く）","多田院多田所町","多田院西1・2丁目（5番を除く）","多田桜木1～2丁目","鼓が滝1～3丁目","西多田（西多田字上平井田・南野山・湯山裏を除く）","西多田1丁目（1・2番除く）・2丁目","東多田1～3丁目","東多田","平野1～3丁目","平野","矢問1～3丁目","矢問東町"]],["川西市","川西地域包括支援センター","666-0016","中央町15-27","072-755-1041","072-757-7810","平日 8:30～17:00",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112320"],["鴬の森町","小花1～2丁目","小戸1～3丁目","霞ケ丘1～2丁目","絹延町","栄町","栄根1丁目・栄根2丁目1～6番地","滝山町（8番除く）","中央町","寺畑1～2丁目","出在家町","花屋敷1～2丁目","花屋敷山手町","萩原1丁目","日高町","火打1～2丁目","丸の内町","満願寺","満願寺町","松が丘町","美園町"]],["川西市","緑台地域包括支援センター","666-0116","水明台1丁目1-198","072-792-6055","072-792-7055","平日 9:00～17:30",[1,"https://chiiki-kaigo.casio.jp/kawanishi/info_services/112276"],["向陽台1～3丁目","水明台1～4丁目","清流台","緑台1～7丁目"]]],"t":[[0,"猪名寺","あ",[[0,11],[1,11],[2,11],[3,11]]],[0,"稲葉荘","あ",[[1,5],[2,5],[3,5],[4,5]]],[0,"稲葉元町","あ",[[1,5],[2,5],[3,5]]],[0,"今福","あ",[[1,2],[2,2]]],[0,"扇町","あ",[[0,4]]],[0,"大島","あ",[[1,4],[2,4],[3,4]]],[0,"大庄川田町","あ",[[0,5]]],[0,"大庄北","あ",[[1,5],[2,5],[3,5],[4,5],[5,5]]],[0,"大庄中通","あ",[[1,4],[2,4],[3,4],[4,4],[5,4]]],[0,"大庄西町","あ",[[1,4],[2,4],[3,4],[4,4]]],[0,"大高洲町","あ",[[0,0]]],[0,"大西町","あ",[[1,6],[2,6],[3,6]]],[0,"大浜町","あ",[[1,4],[2,4]]],[0,"尾浜町","あ",[[1,6],[2,6],[3,6]]],[0,"開明町","か",[[1,0],[2,0],[3,0]]],[0,"梶ケ島","か",[[0,2]]],[0,"上食満","か",[[0,null]]],[0,"上坂部","か",[[1,10],[2,10],[3,10]]],[0,"上ノ島町","か",[[1,7],[2,7],[3,7]]],[0,"瓦宮","か",[[1,10],[2,10]]],[0,"神崎町","か",[[0,3]]],[0,"神田北通","か",[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,1],[8,1],[9,1]]],[0,"神田中通","か",[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,1],[8,1],[9,1]]],[0,"神田南通","か",[[1,0],[2,0],[3,0],[4,1],[5,1],[6,1]]],[0,"北城内","か",[[0,0]]],[0,"北竹谷町","か",[[1,1],[2,1],[3,1]]],[0,"北大物町","か",[[0,0]]],[0,"北初島町","か",[[0,0]]],[0,"金楽寺町","か",[[1,2],[2,2]]],[0,"杭瀬北新町","か",[[1,2],[2,2],[3,2],[4,2]]],[0,"杭瀬寺島","か",[[1,2],[2,2]]],[0,"杭瀬本町","か",[[1,2],[2,2],[3,2]]],[0,"杭瀬南新町","か",[[1,2],[2,2],[3,2],[4,2]]],[0,"久々知","か",[[1,3],[2,3],[3,3]]],[0,"久々知西町","か",[[1,3],[2,3]]],[0,"口田中","か",[[1,10],[2,10]]],[0,"栗山町","か",[[1,6],[2,6]]],[0,"食満","か",[[1,11],[2,11],[3,11],[4,11],[5,11],[6,11],[7,11]]],[0,"玄番北之町","か",[[0,0]]],[0,"玄番南之町","か",[[0,0]]],[0,"琴浦町","か",[[0,5]]],[0,"小中島","か",[[0,10],[1,10],[2,10],[3,10]]],[0,"三反田町","さ",[[1,6],[2,6],[3,6]]],[0,"潮江","さ",[[1,3],[2,3],[3,3],[4,3],[5,3]]],[0,"汐町","さ",[[0,0]]],[0,"椎堂","さ",[[1,11],[2,11]]],[0,"下食満","さ",[[0,null]]],[0,"下坂部","さ",[[1,3],[2,3],[3,3],[4,[{"c":3,"t":"1～10番、14番","r":[[1,10],[14,14]]},{"c":10,"t":"11～13番","r":[[11,13]]}]]]],[0,"昭和通","さ",[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,1],[9,1]]],[0,"昭和南通","さ",[[3,0],[4,0],[5,0],[6,0],[7,0],[8,1],[9,1]]],[0,"常光寺","さ",[[1,3],[2,3],[3,3],[4,3]]],[0,"水明町","さ",[[0,5]]],[0,"末広町","さ",[[1,4],[2,4]]],[0,"崇徳院","さ",[[1,5],[2,5],[3,5]]],[0,"善法寺","さ",[[0,null]]],[0,"善法寺町","さ",[[0,3]]],[0,"高田","た",[[0,null]]],[0,"高田町","た",[[0,3]]],[0,"竹谷町","た",[[1,1],[2,1],[3,1]]],[0,"立花町","た",[[1,6],[2,6],[3,[{"c":6,"t":"1～9番","r":[[1,9]]},{"c":7,"t":"10～37番","r":[[10,37]]}]],[4,6]]],[0,"建家町","た",[[0,0]]],[0,"田能","た",[[1,11],[2,11],[3,11],[4,11],[5,11],[6,11]]],[0,"大物町","た",[[1,[{"c":2,"t":"1～3番、4番1～11号","r":[[1,3],[4,4,1,11]]},{"c":0,"t":"4番12～31号、5～19番","r":[[4,4,12,31],[5,19]]}]],[2,0]]],[0,"塚口町","た",[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]]],[0,"塚口本町","た",[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7],[7,7],[8,11]]],[0,"築地","た",[[1,0],[2,0],[3,0],[4,0],[5,0]]],[0,"次屋","た",[[1,3],[2,3],[3,3],[4,3]]],[0,"常松","た",[[1,9],[2,9]]],[0,"常吉","た",[[1,9],[2,9]]],[0,"鶴町","た",[[0,4]]],[0,"寺町","た",[[0,0]]],[0,"戸ノ内","た",[[0,10]]],[0,"戸ノ内町","た",[[1,10],[2,10],[3,10],[4,10],[5,10],[6,10]]],[0,"富松町","た",[[1,7],[2,7],[3,7],[4,7]]],[0,"道意町","た",[[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4]]],[0,"中食満","な",[[0,null]]],[0,"中在家町","な",[[1,0],[2,0],[3,0],[4,0]]],[0,"中浜町","な",[[0,4]]],[0,"長洲中通","な",[[1,2],[2,2],[3,2]]],[0,"長洲西通","な",[[1,2],[2,2]]],[0,"長洲東通","な",[[1,2],[2,2],[3,2]]],[0,"長洲本通","な",[[1,2],[2,2],[3,2]]],[0,"菜切山町","な",[[0,5]]],[0,"若王寺","な",[[1,10],[2,10],[3,10]]],[0,"七松町","な",[[1,6],[2,6],[3,6]]],[0,"西","な",[[0,4]]],[0,"西海岸町","な",[[0,0]]],[0,"西川","な",[[1,3],[2,3]]],[0,"西昆陽","な",[[1,9],[2,9],[3,9],[4,9]]],[0,"西桜木町","な",[[0,0]]],[0,"西高洲町","な",[[0,0]]],[0,"西立花町","な",[[1,6],[2,[{"c":6,"t":"1～13番、15～19番、28～32番","r":[[1,13],[15,19],[28,32]]},{"c":5,"t":"14番、20～27番、33～35番","r":[[14,14],[20,27],[33,35]]}]],[3,[{"c":6,"t":"1～11番、15～16番","r":[[1,11],[15,16]]},{"c":5,"t":"12～14番、17～20番","r":[[12,14],[17,20]]}]],[4,5],[5,5]]],[0,"西大物町","な",[[0,0]]],[0,"西長洲町","な",[[1,2],[2,2],[3,2]]],[0,"西難波町","な",[[1,1],[2,1],[3,1],[4,1],[5,1],[6,1]]],[0,"西本町","な",[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0]]],[0,"西本町北通","な",[[3,0],[4,0],[5,0]]],[0,"西松島町","な",[[0,0]]],[0,"西御園町","な",[[0,0]]],[0,"西向島町","な",[[0,0]]],[0,"額田","な",[[0,null]]],[0,"額田町","な",[[0,3]]],[0,"浜","は",[[1,3],[2,3],[3,3]]],[0,"浜田町","は",[[1,5],[2,5],[3,5],[4,5],[5,5]]],[0,"東海岸町","は",[[0,0]]],[0,"東桜木町","は",[[0,0]]],[0,"東園田町","は",[[1,11],[2,11],[3,11],[4,11],[5,11],[6,11],[7,11],[8,10],[9,10]]],[0,"東高洲町","は",[[0,0]]],[0,"東大物町","は",[[1,[{"c":2,"t":"1番","r":[[1,1]]},{"c":0,"t":"1番以外","e":1}]],[2,0]]],[0,"東塚口町","は",[[1,10],[2,10]]],[0,"東七松町","は",[[1,6],[2,6]]],[0,"東難波町","は",[[1,1],[2,1],[3,1],[4,1],[5,0]]],[0,"東初島町","は",[[0,0]]],[0,"東浜町","は",[[0,0]]],[0,"東本町","は",[[1,0],[2,0],[3,0],[4,0]]],[0,"東松島町","は",[[0,0]]],[0,"東御園町","は",[[0,0]]],[0,"東向島西之町","は",[[0,0]]],[0,"東向島東之町","は",[[0,0]]],[0,"扶桑町","は",[[0,1]]],[0,"船出","は",[[0,0]]],[0,"平左衛門町","は",[[0,4]]],[0,"法界寺","は",[[0,null]]],[0,"又兵衛","ま",[[0,4]]],[0,"丸島町","ま",[[0,4]]],[0,"水堂町","ま",[[1,6],[2,6],[3,7],[4,[{"c":6,"t":"11番1～4号、11番18～26号","r":[[11,11,1,4],[11,11,18,26]]},{"c":8,"t":"11番5～17号と、11番以外","r":[[11,11,5,17]],"e":1}]]]],[0,"御園","ま",[[1,10],[2,10],[3,10]]],[0,"御園町","ま",[[0,0]]],[0,"南清水","ま",[[0,11]]],[0,"南城内","ま",[[0,0]]],[0,"南竹谷町","ま",[[1,0],[2,0],[3,0]]],[0,"南塚口町","ま",[[1,10],[2,10],[3,10],[4,10],[5,[{"c":10,"t":"1～12番","r":[[1,12]]},{"c":6,"t":"13～17番","r":[[13,17]]}]],[6,[{"c":10,"t":"1～9番","r":[[1,9]]},{"c":6,"t":"10番","r":[[10,10]]}]],[7,6],[8,7]]],[0,"南七松町","ま",[[1,6],[2,6]]],[0,"南初島町","ま",[[0,0]]],[0,"南武庫之荘","ま",[[1,8],[2,7],[3,7],[4,8],[5,8],[6,9],[7,9],[8,9],[9,9],[10,9],[11,9],[12,9]]],[0,"宮内町","ま",[[1,1],[2,1],[3,1]]],[0,"武庫川町","ま",[[1,4],[2,4],[3,4],[4,4]]],[0,"武庫町","ま",[[1,9],[2,9],[3,9],[4,9]]],[0,"武庫の里","ま",[[1,9],[2,9]]],[0,"武庫之荘","ま",[[1,8],[2,8],[3,8],[4,8],[5,8],[6,8],[7,8],[8,8],[9,8]]],[0,"武庫之荘西","ま",[[2,8]]],[0,"武庫之荘東","ま",[[1,8],[2,7]]],[0,"武庫之荘本町","ま",[[1,8],[2,8],[3,[{"c":7,"t":"1～14番","r":[[1,14]]},{"c":8,"t":"15～26番","r":[[15,26]]}]]]],[0,"武庫元町","ま",[[1,9],[2,9],[3,9]]],[0,"武庫豊町","ま",[[2,9],[3,9]]],[0,"名神町","ま",[[1,6],[2,6],[3,3]]],[0,"元浜町","ま",[[1,4],[2,4],[3,4],[4,4],[5,4]]],[0,"弥生ケ丘町","や",[[0,3]]],[0,"蓬川荘園","や",[[0,1]]],[0,"蓬川町","や",[[0,5]]],[1,"天津","あ",[[0,37]]],[1,"荒牧","あ",[[1,32],[2,32],[3,32],[4,32],[5,32],[6,32],[7,32]]],[1,"荒牧南","あ",[[1,32],[2,32],[3,32],[4,32]]],[1,"安堂寺町","あ",[[1,35],[2,35],[3,35],[4,35],[5,35],[6,35],[7,35]]],[1,"池尻","あ",[[1,[{"c":39,"t":"390～397番地、586～589番地","r":[[390,397],[586,589]]},{"c":36,"t":"上記以外","e":1}]],[2,39],[3,39],[4,39],[5,[{"c":36,"t":"1～24番地","r":[[1,24]]},{"c":39,"t":"1～24番地以外","e":1}]],[6,39],[7,39]]],[1,"伊丹","あ",[[0,37],[1,37],[2,37],[3,37],[4,37],[5,37],[6,37],[7,37],[8,37]]],[1,"稲野町","あ",[[1,40],[2,40],[3,40],[4,40],[5,40],[6,40],[7,40],[8,40]]],[1,"鋳物師","あ",[[1,38],[2,38],[3,38],[4,38],[5,38]]],[1,"岩屋","あ",[[0,37],[1,37],[2,37]]],[1,"梅ノ木","あ",[[1,40],[2,40],[3,40],[4,40],[5,40],[6,40],[7,35]]],[1,"大鹿","あ",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38],[7,38]]],[1,"大野","あ",[[1,32],[2,32],[3,32]]],[1,"荻野","あ",[[1,32],[2,32],[3,32],[4,32],[5,32],[6,32],[7,32],[8,32]]],[1,"荻野西","あ",[[1,34],[2,32]]],[1,"奥畑","あ",[[1,36],[2,36],[3,36],[4,36],[5,36]]],[1,"小阪田","あ",[[0,37]]],[1,"柏木町","か",[[1,40],[2,40],[3,40]]],[1,"春日丘","か",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38]]],[1,"北伊丹","か",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38],[7,38],[8,38],[9,38]]],[1,"北河原","か",[[0,33],[1,33],[2,33],[3,[{"c":33,"t":"1番、2番","r":[[1,2]]},{"c":38,"t":"3番、4番","r":[[3,4]]}]],[4,33],[5,33],[6,38]]],[1,"北園","か",[[1,38],[2,38],[3,38]]],[1,"北野","か",[[1,32],[2,32],[3,32],[4,32],[5,32],[6,32]]],[1,"北本町","か",[[1,33],[2,33],[3,[{"c":38,"t":"200～241番地","r":[[200,241]]},{"c":33,"t":"200～241番地以外","e":1}]]]],[1,"行基町","か",[[1,33],[2,[{"c":35,"t":"96・97番地、117～119番地","r":[[96,97],[117,119]]},{"c":33,"t":"上記以外","e":1}]],[3,35],[4,35]]],[1,"口酒井","か",[[0,37],[1,37],[2,37],[3,37]]],[1,"車塚","か",[[1,35],[2,35],[3,35]]],[1,"桑津","か",[[1,37],[2,37],[3,37],[4,37]]],[1,"鴻池","か",[[1,34],[2,[{"c":34,"t":"1～7番、8番3号、13番、14番","r":[[8,8,3,3],[1,7],[13,14]]},{"c":39,"t":"8番（3号を除く）、9～12番","r":[[8,12]]}]],[3,34],[4,34],[5,34],[6,34],[7,32]]],[1,"昆陽","か",[[1,34],[2,34],[3,34],[4,34],[5,34],[6,34],[7,34],[8,[{"c":36,"t":"44～47番地、49番地の1・2、50～70番地、85番地","r":[[44,47],[49,49,1,2],[50,70],[85,85]]},{"c":34,"t":"上記以外","e":1}]]]],[1,"昆陽池","か",[[1,34],[2,34],[3,34]]],[1,"昆陽泉町","か",[[1,33],[2,33],[3,33],[4,33],[5,33],[6,33]]],[1,"昆陽北","か",[[1,[{"c":34,"t":"1～4番","r":[[1,4]]},{"c":36,"t":"5～7番","r":[[5,7]]}]],[2,34]]],[1,"昆陽東","か",[[1,34],[2,34],[3,[{"c":33,"t":"2番","r":[[2,2]]},{"c":34,"t":"2番以外","e":1}]],[4,33],[5,33],[6,33]]],[1,"昆陽南","か",[[1,33],[2,33],[3,33],[4,[{"c":36,"t":"7番57号の1・2","r":[[7,7,57,57]]},{"c":33,"t":"上記以外","e":1}]],[5,36]]],[1,"御願塚","か",[[1,40],[2,40],[3,40],[4,40],[5,40],[6,35],[7,35],[8,40]]],[1,"桜ケ丘","さ",[[1,33],[2,33],[3,33],[4,33],[5,33],[6,33],[7,33],[8,33]]],[1,"清水","さ",[[1,33],[2,33],[3,33],[4,33]]],[1,"下河原","さ",[[0,38],[1,38],[2,38],[3,38]]],[1,"鈴原町","さ",[[1,35],[2,35],[3,35],[4,35],[5,35],[6,35],[7,35],[8,35],[9,35]]],[1,"千僧","さ",[[1,34],[2,34],[3,34],[4,34],[5,34],[6,34]]],[1,"高台","た",[[1,38],[2,38],[3,38],[4,38],[5,38]]],[1,"中央","た",[[1,33],[2,33],[3,33],[4,33],[5,33],[6,33]]],[1,"寺本","た",[[1,36],[2,36],[3,36],[4,36],[5,36],[6,36]]],[1,"寺本東","た",[[1,[{"c":33,"t":"1番7～12号","r":[[1,1,7,12]]},{"c":36,"t":"1番7～12号以外","e":1}]],[2,36]]],[1,"中野北","な",[[1,39],[2,39],[3,39],[4,39]]],[1,"中野西","な",[[1,39],[2,39],[3,39],[4,39]]],[1,"中野東","な",[[1,[{"c":34,"t":"1～106番地、245～259番地、272～298番地、303番地","r":[[1,106],[245,259],[272,298],[303,303]],"n":1},{"c":39,"t":"上記以外","e":1,"n":1}]],[2,[{"c":34,"t":"1～98番地、196～202番地、206番地、218～228番地、376番地、377番地、400番地","r":[[1,98],[196,202],[206,206],[218,228],[376,377],[400,400]]},{"c":39,"t":"上記以外","e":1}]],[3,39]]],[1,"中村","な",[[0,37]]],[1,"西桑津","な",[[0,37]]],[1,"西台","な",[[1,33],[2,33],[3,33],[4,33],[5,33]]],[1,"西野","な",[[1,39],[2,39],[3,39],[4,39],[5,39],[6,39],[7,39],[8,39]]],[1,"野間","な",[[1,35],[2,35],[3,35],[4,35],[5,35],[6,35],[7,35],[8,35]]],[1,"野間北","な",[[1,36],[2,36],[3,36],[4,36],[5,36],[6,36]]],[1,"東有岡","は",[[1,37],[2,37],[3,37],[4,37],[5,37]]],[1,"東桑津","は",[[0,37]]],[1,"東野","は",[[1,32],[2,32],[3,32],[4,32],[5,32],[6,32],[7,32],[8,32]]],[1,"平松","は",[[1,40],[2,40],[3,40],[4,40],[5,40],[6,40],[7,40]]],[1,"広畑","は",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38]]],[1,"藤ノ木","は",[[1,37],[2,33],[3,33]]],[1,"船原","は",[[1,33],[2,33]]],[1,"堀池","は",[[1,33],[2,33],[3,33],[4,33],[5,33]]],[1,"松ケ丘","ま",[[1,34],[2,34],[3,34],[4,34]]],[1,"美鈴町","ま",[[1,35],[2,35],[3,33],[4,33],[5,33]]],[1,"瑞ケ丘","ま",[[1,38],[2,38],[3,38],[4,38],[5,38]]],[1,"瑞原","ま",[[1,34],[2,34],[3,34],[4,34]]],[1,"瑞穂町","ま",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38]]],[1,"緑ケ丘","ま",[[1,38],[2,38],[3,38],[4,38],[5,38],[6,38],[7,38]]],[1,"南鈴原","ま",[[1,35],[2,35],[3,35],[4,35]]],[1,"南町","ま",[[1,40],[2,40],[3,37],[4,[{"c":37,"t":"8番","r":[[8,8]]},{"c":40,"t":"1～7番","r":[[1,7]]}]]]],[1,"南野","ま",[[1,40],[2,35],[3,35],[4,35],[5,35],[6,35]]],[1,"南野北","ま",[[1,35],[2,35],[3,35],[4,35],[5,35],[6,35]]],[1,"南本町","ま",[[1,37],[2,37],[3,[{"c":40,"t":"1番10～20号、2番","r":[[1,1,10,20],[2,2]]},{"c":37,"t":"1番1～7号・24号、3番、4番","r":[[1,1,1,7],[1,1,24,24],[3,4]]}]],[4,[{"c":40,"t":"1番、2番","r":[[1,2]]},{"c":37,"t":"3番、4番","r":[[3,4]]}]],[5,[{"c":40,"t":"1番、2番","r":[[1,2]]},{"c":37,"t":"3番、4番","r":[[3,4]]}]],[6,[{"c":40,"t":"1番、2番","r":[[1,2]]},{"c":37,"t":"3番、4番","r":[[3,4]]}]],[7,[{"c":40,"t":"1番","r":[[1,1]]},{"c":37,"t":"2番、3番","r":[[2,3]]}]]]],[1,"宮ノ前","ま",[[1,33],[2,33],[3,33]]],[1,"森本","ま",[[0,37],[1,37],[2,37],[3,37],[4,37],[5,37],[6,37],[7,37],[8,37],[9,37]]],[1,"山田","や",[[1,36],[2,36],[3,36],[4,36],[5,36],[6,36]]],[1,"若菱町","わ",[[1,40],[2,40],[3,40],[4,40],[5,40],[6,40]]],[2,"相生町","あ",[[0,12]]],[2,"青木町","あ",[[0,18]]],[2,"青葉台","あ",[[1,23],[2,23]]],[2,"上鳴尾町","あ",[[0,14]]],[2,"朝凪町","あ",[[0,13]]],[2,"芦原町","あ",[[0,18]]],[2,"愛宕山","あ",[[0,19]]],[2,"荒戎町","あ",[[0,24]]],[2,"荒木町","あ",[[0,19]]],[2,"池田町","あ",[[0,13]]],[2,"池開町","あ",[[0,16]]],[2,"石在町","あ",[[0,13]]],[2,"石刎町","あ",[[0,20]]],[2,"泉町","あ",[[0,24]]],[2,"一ケ谷町","あ",[[0,22]]],[2,"市庭町","あ",[[0,24]]],[2,"一里山町","あ",[[0,21]]],[2,"今在家町","あ",[[0,24]]],[2,"今津曙町","あ",[[0,17]]],[2,"今津上野町","あ",[[0,17]]],[2,"今津大東町","あ",[[0,13]]],[2,"今津久寿川町","あ",[[0,13]]],[2,"今津社前町","あ",[[0,13]]],[2,"今津巽町","あ",[[0,13]]],[2,"今津出在家町","あ",[[0,13]]],[2,"今津西浜町","あ",[[0,13]]],[2,"今津野田町","あ",[[0,17]]],[2,"今津二葉町","あ",[[0,13]]],[2,"今津真砂町","あ",[[0,13]]],[2,"今津水波町","あ",[[0,13]]],[2,"今津港町","あ",[[0,13]]],[2,"今津山中町","あ",[[0,17]]],[2,"上ケ原十番町","あ",[[0,22]]],[2,"上ケ原一番町","あ",[[0,22]]],[2,"上ケ原二番町","あ",[[0,22]]],[2,"上ケ原三番町","あ",[[0,22]]],[2,"上ケ原四番町","あ",[[0,22]]],[2,"上ケ原五番町","あ",[[0,22]]],[2,"上ケ原六番町","あ",[[0,22]]],[2,"上ケ原七番町","あ",[[0,22]]],[2,"上ケ原八番町","あ",[[0,22]]],[2,"上ケ原九番町","あ",[[0,22]]],[2,"上ケ原山田町","あ",[[0,22]]],[2,"上ケ原山手町","あ",[[0,22]]],[2,"上田中町","あ",[[0,15]]],[2,"上田西町","あ",[[0,15]]],[2,"上田東町","あ",[[0,15]]],[2,"江上町","あ",[[0,12]]],[2,"枝川町","あ",[[0,16]]],[2,"老松町","あ",[[0,20]]],[2,"大井手町","あ",[[0,12]]],[2,"大島町","あ",[[0,21]]],[2,"大谷町","あ",[[0,12]]],[2,"大畑町","あ",[[0,19]]],[2,"大浜町","あ",[[0,24]]],[2,"大森町","あ",[[0,19]]],[2,"大屋町","あ",[[0,18]]],[2,"岡田山","あ",[[0,[{"c":19,"t":"1～3番","r":[[1,3]]},{"c":22,"t":"4～7番","r":[[4,7]]}]]]],[2,"奥畑","あ",[[0,20]]],[2,"御茶家所町","あ",[[0,12]]],[2,"神楽町","か",[[0,24]]],[2,"笠屋町","か",[[0,15]]],[2,"霞町","か",[[0,12]]],[2,"甲山町","か",[[0,20]]],[2,"上大市","か",[[1,22],[2,22],[3,21],[4,21],[5,21]]],[2,"神垣町","か",[[0,12]]],[2,"上甲子園","か",[[1,17],[2,17],[3,17],[4,17],[5,17]]],[2,"上甲東園","か",[[1,22],[2,22],[3,22],[4,22],[5,22],[6,22]]],[2,"神園町","か",[[0,20]]],[2,"上之町","か",[[0,19]]],[2,"上葭原町","か",[[0,24]]],[2,"柏堂町","か",[[0,20]]],[2,"柏堂西町","か",[[0,20]]],[2,"川添町","か",[[0,24]]],[2,"川西町","か",[[0,24]]],[2,"河原町","か",[[0,19]]],[2,"川東町","か",[[0,24]]],[2,"瓦林町","か",[[0,18]]],[2,"神呪町","か",[[0,22]]],[2,"神原","か",[[0,20]]],[2,"学文殿町","か",[[1,14],[2,14]]],[2,"菊谷町","か",[[0,12]]],[2,"木津山町","か",[[0,12]]],[2,"北口町","か",[[0,19]]],[2,"北昭和町","か",[[0,19]]],[2,"北名次町","か",[[0,20]]],[2,"北山町","か",[[0,20]]],[2,"北六甲台","か",[[1,25],[2,25],[3,25],[4,25],[5,25]]],[2,"清瀬台","か",[[0,23]]],[2,"久出ケ谷町","か",[[0,12]]],[2,"国見台","か",[[1,23],[2,23],[3,23],[4,23],[5,23],[6,23]]],[2,"久保町","か",[[0,24]]],[2,"熊野町","か",[[0,18]]],[2,"雲井町","か",[[0,12]]],[2,"鞍掛町","か",[[0,24]]],[2,"苦楽園一番町","か",[[0,20]]],[2,"苦楽園二番町","か",[[0,20]]],[2,"苦楽園三番町","か",[[0,20]]],[2,"苦楽園四番町","か",[[0,20]]],[2,"苦楽園五番町","か",[[0,20]]],[2,"苦楽園六番町","か",[[0,20]]],[2,"結善町","か",[[0,20]]],[2,"剣谷町","か",[[0,20]]],[2,"甲子園一番町","か",[[0,14]]],[2,"甲子園二番町","か",[[0,14]]],[2,"甲子園三番町","か",[[0,14]]],[2,"甲子園四番町","か",[[0,14]]],[2,"甲子園五番町","か",[[0,14]]],[2,"甲子園六番町","か",[[0,14]]],[2,"甲子園七番町","か",[[0,16]]],[2,"甲子園八番町","か",[[0,16]]],[2,"甲子園九番町","か",[[0,16]]],[2,"甲子園網引町","か",[[0,13]]],[2,"甲子園浦風町","か",[[0,17]]],[2,"甲子園口","か",[[1,17],[2,17],[3,17],[4,17],[5,17],[6,17]]],[2,"甲子園口北町","か",[[0,18]]],[2,"甲子園洲鳥町","か",[[0,13]]],[2,"甲子園砂田町","か",[[0,17]]],[2,"甲子園高潮町","か",[[0,13]]],[2,"甲子園町","か",[[0,16]]],[2,"甲子園浜田町","か",[[0,17]]],[2,"甲子園浜","か",[[1,16],[2,16],[3,16]]],[2,"甲子園春風町","か",[[0,17]]],[2,"甲子園三保町","か",[[0,17]]],[2,"甲子園六石町","か",[[0,17]]],[2,"甲東園","か",[[1,21],[2,21],[3,22]]],[2,"甲風園","か",[[1,19],[2,19],[3,19]]],[2,"甲陽園山王町","か",[[0,20]]],[2,"甲陽園西山町","か",[[0,20]]],[2,"甲陽園東山町","か",[[0,20]]],[2,"甲陽園日之出町","か",[[0,20]]],[2,"甲陽園本庄町","か",[[0,20]]],[2,"甲陽園目神山町","か",[[0,20]]],[2,"甲陽園若江町","か",[[0,20]]],[2,"甑岩町","か",[[0,20]]],[2,"越水字社家郷山","か",[[0,20]]],[2,"越水町","か",[[0,12]]],[2,"小曽根町","か",[[1,14],[2,14],[3,14],[4,14]]],[2,"寿町","か",[[0,12]]],[2,"小松北町","か",[[1,14],[2,14]]],[2,"小松町","か",[[1,14],[2,14]]],[2,"小松西町","か",[[1,14],[2,14]]],[2,"小松東町","か",[[1,14],[2,14],[3,14]]],[2,"小松南町","か",[[1,14],[2,14],[3,14]]],[2,"郷免町","か",[[0,12]]],[2,"西福町","さ",[[0,18]]],[2,"桜谷町","さ",[[0,12]]],[2,"桜町","さ",[[0,20]]],[2,"五月ケ丘","さ",[[0,20]]],[2,"里中町","さ",[[1,14],[2,14],[3,14]]],[2,"産所町","さ",[[0,24]]],[2,"塩瀬町名塩","さ",[[0,23]]],[2,"塩瀬町生瀬","さ",[[0,23]]],[2,"獅子ケ口町","さ",[[0,20]]],[2,"清水町","さ",[[0,12]]],[2,"下大市西町","さ",[[0,22]]],[2,"下大市東町","さ",[[0,22]]],[2,"下葭原町","さ",[[0,24]]],[2,"社家町","さ",[[0,24]]],[2,"松籟荘","さ",[[0,22]]],[2,"城山","さ",[[0,12]]],[2,"新甲陽町","さ",[[0,20]]],[2,"神明町","さ",[[0,18]]],[2,"鷲林寺","さ",[[0,20],[1,20],[2,20]]],[2,"鷲林寺町","さ",[[0,20]]],[2,"鷲林寺南町","さ",[[0,20]]],[2,"城ケ堀町","さ",[[0,12]]],[2,"神祇官町","さ",[[0,18]]],[2,"末広町","さ",[[0,12]]],[2,"角石町","さ",[[0,20]]],[2,"すみれ台","さ",[[1,25],[2,25],[3,25]]],[2,"染殿町","さ",[[0,13]]],[2,"大社町","た",[[0,[{"c":19,"t":"1・2番、7～10番、13番","r":[[1,2],[7,10],[13,13]]},{"c":20,"t":"3～6番、11・12番","r":[[3,6],[11,12]]}]]]],[2,"高木西町","た",[[0,19]]],[2,"高木東町","た",[[0,19]]],[2,"高座町","た",[[0,19]]],[2,"高須町","た",[[1,15],[2,15]]],[2,"高塚町","た",[[0,12]]],[2,"高畑町","た",[[0,18]]],[2,"高松町","た",[[0,18]]],[2,"田代町","た",[[0,18]]],[2,"田近野町","た",[[0,21]]],[2,"建石町","た",[[0,24]]],[2,"田中町","た",[[0,24]]],[2,"段上町","た",[[1,21],[2,21],[3,21],[4,21],[5,21],[6,21],[7,21],[8,21]]],[2,"千歳町","た",[[0,12]]],[2,"津田町","た",[[0,12]]],[2,"堤町","た",[[0,19]]],[2,"津門綾羽町","た",[[0,17]]],[2,"津門飯田町","た",[[0,17]]],[2,"津門稲荷町","た",[[0,17]]],[2,"津門大箇町","た",[[0,17]]],[2,"津門大塚町","た",[[0,17]]],[2,"津門川町","た",[[0,13]]],[2,"津門呉羽町","た",[[0,17]]],[2,"津門住江町","た",[[0,13]]],[2,"津門西口町","た",[[0,17]]],[2,"津門仁辺町","た",[[0,17]]],[2,"津門宝津町","た",[[0,17]]],[2,"天道町","た",[[0,18]]],[2,"常磐町","た",[[0,12]]],[2,"戸崎町","た",[[0,17]]],[2,"戸田町","た",[[0,24]]],[2,"殿山町","た",[[0,12]]],[2,"中島町","な",[[0,18]]],[2,"中須佐町","な",[[0,[{"c":12,"t":"1～8番","r":[[1,8]]},{"c":18,"t":"9番","r":[[9,9]]}]]]],[2,"中殿町","な",[[0,18]]],[2,"中浜町","な",[[0,24]]],[2,"中前田町","な",[[0,12]]],[2,"中屋町","な",[[0,19]]],[2,"中葭原町","な",[[0,24]]],[2,"長田町","な",[[0,19]]],[2,"名塩","な",[[1,23],[2,23],[3,23]]],[2,"名塩赤坂","な",[[0,23]]],[2,"名塩ガーデン","な",[[0,23]]],[2,"名塩木之元","な",[[0,23]]],[2,"名塩さくら台","な",[[1,23],[2,23],[3,23],[4,23]]],[2,"名塩山荘","な",[[0,23]]],[2,"名塩新町","な",[[0,23]]],[2,"名塩茶園町","な",[[0,23]]],[2,"名塩東久保","な",[[0,23]]],[2,"名塩平成台","な",[[0,23]]],[2,"名塩南台","な",[[1,23],[2,23],[3,23],[4,23]]],[2,"名塩美山","な",[[0,23]]],[2,"名次町","な",[[0,20]]],[2,"生瀬高台","な",[[0,23]]],[2,"生瀬町","な",[[1,23],[2,23]]],[2,"生瀬東町","な",[[0,23]]],[2,"生瀬武庫川町","な",[[0,23]]],[2,"鳴尾町","な",[[1,16],[2,16],[3,16],[4,16],[5,16]]],[2,"鳴尾浜","な",[[1,15],[2,15],[3,15]]],[2,"南郷町","な",[[0,12]]],[2,"仁川五ケ山町","な",[[0,22]]],[2,"仁川町","な",[[1,21],[2,21],[3,22],[4,22],[5,22],[6,22]]],[2,"仁川百合野町","な",[[0,22]]],[2,"西田町","な",[[0,12]]],[2,"西宮浜","な",[[1,26],[2,26],[3,26],[4,26]]],[2,"西波止町","な",[[0,24]]],[2,"西平町","な",[[0,20]]],[2,"能登町","な",[[0,19]]],[2,"野間町","な",[[0,19]]],[2,"羽衣町","は",[[0,12]]],[2,"櫨塚町","は",[[0,12]]],[2,"花園町","は",[[0,14]]],[2,"花の峯","は",[[0,23]]],[2,"浜甲子園","は",[[1,16],[2,16],[3,16],[4,16]]],[2,"浜町","は",[[0,24]]],[2,"浜松原町","は",[[0,13]]],[2,"浜脇町","は",[[0,24]]],[2,"林田町","は",[[0,19]]],[2,"馬場町","は",[[0,24]]],[2,"東鳴尾町","は",[[1,15],[2,15]]],[2,"東浜町","は",[[0,13]]],[2,"東町","は",[[1,13],[2,13]]],[2,"東山台","は",[[1,23],[2,23],[3,23],[4,23],[5,23]]],[2,"樋之池町","は",[[0,20]]],[2,"樋ノ口町","は",[[1,21],[2,21]]],[2,"日野町","は",[[0,19]]],[2,"平木町","は",[[0,18]]],[2,"平松町","は",[[0,12]]],[2,"広田町","は",[[0,19]]],[2,"毘沙門町","は",[[0,20]]],[2,"深津町","は",[[0,18]]],[2,"深谷町","は",[[0,12]]],[2,"伏原町","は",[[0,19]]],[2,"二見町","は",[[0,18]]],[2,"古川町","は",[[0,16]]],[2,"分銅町","は",[[0,12]]],[2,"宝生ケ丘","は",[[1,23],[2,23]]],[2,"豊楽町","は",[[0,20]]],[2,"堀切町","は",[[0,24]]],[2,"本町","は",[[0,24]]],[2,"前浜町","ま",[[0,24]]],[2,"松生町","ま",[[0,12]]],[2,"松風町","ま",[[0,20]]],[2,"松ケ丘町","ま",[[0,12]]],[2,"松下町","ま",[[0,24]]],[2,"松園町","ま",[[0,12]]],[2,"松並町","ま",[[0,18]]],[2,"松原町","ま",[[0,13]]],[2,"松山町","ま",[[0,18]]],[2,"丸橋町","ま",[[0,19]]],[2,"満池谷町","ま",[[0,12]]],[2,"美作町","ま",[[0,20]]],[2,"南甲子園","ま",[[1,16],[2,16],[3,16]]],[2,"南越木岩町","ま",[[0,20]]],[2,"南昭和町","ま",[[0,[{"c":19,"t":"3番","r":[[3,3]]},{"c":18,"t":"3番以外","e":1}]]]],[2,"宮西町","ま",[[0,24]]],[2,"宮前町","ま",[[0,24]]],[2,"武庫川町","ま",[[0,16]]],[2,"室川町","ま",[[0,12]]],[2,"森下町","ま",[[0,18]]],[2,"門前町","ま",[[0,22]]],[2,"門戸岡田町","ま",[[0,22]]],[2,"門戸荘","ま",[[0,22]]],[2,"門戸西町","ま",[[0,22]]],[2,"門戸東町","ま",[[0,22]]],[2,"薬師町","や",[[0,19]]],[2,"屋敷町","や",[[0,24]]],[2,"安井町","や",[[0,12]]],[2,"柳本町","や",[[0,12]]],[2,"山口町上山口","や",[[0,25],[1,25],[2,25],[3,25],[4,25]]],[2,"山口町金仙寺","や",[[0,25],[1,25],[2,25],[3,25]]],[2,"山口町香花園","や",[[0,25]]],[2,"山口町下山口","や",[[0,25],[1,25],[2,25],[3,25],[4,25],[5,25]]],[2,"山口町中野","や",[[0,25],[1,25],[2,25],[3,25]]],[2,"山口町名来","や",[[0,25],[1,25],[2,25]]],[2,"山口町阪神流通センター","や",[[1,25],[2,25],[3,25]]],[2,"山口町船坂","や",[[0,25]]],[2,"湯元町","や",[[0,20]]],[2,"弓場町","や",[[0,24]]],[2,"用海町","や",[[0,13]]],[2,"与古道町","や",[[0,13]]],[2,"両度町","ら",[[0,18]]],[2,"六湛寺町","ら",[[0,24]]],[2,"六軒町","ら",[[0,20]]],[2,"若草町","わ",[[1,14],[2,14]]],[2,"若松町","わ",[[0,12]]],[2,"若山町","わ",[[0,22]]],[2,"和上町","わ",[[0,24]]],[3,"赤松","あ",[[0,50]]],[3,"石道","あ",[[0,50]]],[3,"芋生","あ",[[0,50]]],[3,"鴬が丘","あ",[[0,51]]],[3,"鴬台","あ",[[1,51],[2,51]]],[3,"鴬の森町","あ",[[0,53]]],[3,"小戸","あ",[[1,53],[2,53],[3,53]]],[3,"小花","あ",[[1,53],[2,53]]],[3,"霞ケ丘","か",[[1,53],[2,53]]],[3,"加茂","か",[[1,49],[2,49],[3,49],[4,49],[5,49],[6,49]]],[3,"絹延町","か",[[0,53]]],[3,"錦松台","か",[[0,51]]],[3,"久代","か",[[1,49],[2,49],[3,49],[4,49],[5,49],[6,49]]],[3,"国崎","か",[[0,48]]],[3,"黒川","か",[[0,48]]],[3,"けやき坂","か",[[1,50],[2,50],[3,50],[4,50],[5,50]]],[3,"下財町","か",[[0,48]]],[3,"向陽台","か",[[1,54],[2,54],[3,54]]],[3,"栄町","さ",[[0,53]]],[3,"栄根","さ",[[1,53],[2,[{"c":53,"t":"1～6番","r":[[1,6]]},{"c":49,"t":"1～6番以外","e":1}]]]],[3,"笹部","さ",[[0,48],[1,48],[2,48],[3,48]]],[3,"下加茂","さ",[[1,49],[2,49]]],[3,"新田","さ",[[1,52],[2,52],[3,52]]],[3,"水明台","さ",[[1,54],[2,54],[3,54],[4,54]]],[3,"清流台","さ",[[0,54]]],[3,"清和台西","さ",[[1,50],[2,50],[3,50],[4,50],[5,50]]],[3,"清和台東","さ",[[1,50],[2,50],[3,50],[4,50],[5,50]]],[3,"滝山町","た",[[0,[{"c":51,"t":"8番","r":[[8,8]]},{"c":53,"t":"8番以外","e":1}]]]],[3,"多田院","た",[[0,[{"c":50,"t":"字滝ヶ原・字駒塚・字井戸ヶ上","z":["滝ケ原","駒塚","井戸ケ上"]},{"c":52,"t":"上記以外の字","e":1}]],[1,52],[2,52]]],[3,"多田院多田所町","た",[[0,52]]],[3,"多田院西","た",[[1,52],[2,[{"c":50,"t":"5番","r":[[5,5]]},{"c":52,"t":"5番以外","e":1}]]]],[3,"多田桜木","た",[[1,52],[2,52]]],[3,"大和西","た",[[1,48],[2,48],[3,48],[4,48],[5,48]]],[3,"大和東","た",[[1,48],[2,48],[3,48],[4,48],[5,48]]],[3,"中央町","た",[[0,53]]],[3,"鼓が滝","た",[[1,52],[2,52],[3,52]]],[3,"寺畑","た",[[1,53],[2,53]]],[3,"出在家町","た",[[0,53]]],[3,"長尾町","な",[[0,48]]],[3,"西畦野","な",[[0,48],[1,48],[2,48]]],[3,"西多田","な",[[0,[{"c":51,"t":"字上平井田・字南野山・字湯山裏","z":["上平井田","南野山","湯山裏"]},{"c":52,"t":"上記以外の字","e":1}]],[1,[{"c":51,"t":"1番、2番","r":[[1,2]]},{"c":52,"t":"1番・2番以外","e":1}]],[2,52]]],[3,"萩原","は",[[1,53],[2,51],[3,51]]],[3,"萩原台西","は",[[1,51],[2,51],[3,51]]],[3,"萩原台東","は",[[1,51],[2,51]]],[3,"花屋敷","は",[[1,53],[2,53]]],[3,"花屋敷山手町","は",[[0,53]]],[3,"火打","は",[[1,53],[2,53]]],[3,"東畦野","は",[[0,48],[1,48],[2,48],[3,48],[4,48],[5,48],[6,48]]],[3,"東畦野山手","は",[[1,48],[2,48]]],[3,"東久代","は",[[1,49],[2,49]]],[3,"東多田","は",[[0,52],[1,52],[2,52],[3,52]]],[3,"日高町","は",[[0,53]]],[3,"一庫","は",[[0,48],[1,48],[2,48],[3,48]]],[3,"平野","は",[[0,52],[1,52],[2,52],[3,52]]],[3,"松が丘町","ま",[[0,53]]],[3,"丸の内町","ま",[[0,53]]],[3,"丸山台","ま",[[1,48],[2,48],[3,48]]],[3,"満願寺","ま",[[0,53]]],[3,"満願寺町","ま",[[0,53]]],[3,"美園町","ま",[[0,53]]],[3,"緑が丘","ま",[[1,48],[2,48]]],[3,"緑台","ま",[[1,54],[2,54],[3,54],[4,54],[5,54],[6,54],[7,54]]],[3,"南野坂","ま",[[1,51],[2,51]]],[3,"南花屋敷","ま",[[1,49],[2,49],[3,49],[4,49]]],[3,"見野","ま",[[1,48],[2,48],[3,48]]],[3,"美山台","ま",[[1,48],[2,48],[3,48]]],[3,"虫生","ま",[[0,50]]],[3,"矢問","や",[[1,52],[2,52],[3,52]]],[3,"矢問東町","や",[[0,52]]],[3,"柳谷","や",[[0,50]]],[3,"山下","や",[[0,48]]],[3,"山下町","や",[[0,48]]],[3,"山原","や",[[0,48],[1,48],[2,48]]],[3,"湯山台","や",[[1,51],[2,51]]],[3,"横路","や",[[0,48]]],[3,"若宮","わ",[[0,50]]],[4,"青葉台","あ",[[1,42],[2,42]]],[4,"安倉北","あ",[[1,44],[2,44],[3,44],[4,44],[5,44]]],[4,"安倉中","あ",[[1,44],[2,44],[3,44],[4,44],[5,44],[6,44]]],[4,"安倉西","あ",[[1,44],[2,44],[3,44],[4,44]]],[4,"安倉南","あ",[[1,44],[2,44],[3,44],[4,44]]],[4,"旭町","あ",[[1,43],[2,44],[3,44]]],[4,"泉ガ丘","あ",[[0,43]]],[4,"泉町","あ",[[0,44]]],[4,"伊孑志","あ",[[0,42],[1,42],[2,42],[3,42],[4,[{"c":41,"t":"2～7番","r":[[2,7]]},{"c":42,"t":"2～7番以外","e":1}]]]],[4,"今里町","あ",[[0,44]]],[4,"梅野町","あ",[[0,42]]],[4,"大原野","あ",[[0,47]]],[4,"大吹町","あ",[[0,41]]],[4,"小林","あ",[[0,42],[1,41],[2,41],[3,41],[4,41],[5,41]]],[4,"鹿塩","か",[[0,41],[1,41],[2,41]]],[4,"金井町","か",[[0,44]]],[4,"上佐曽利","か",[[0,47]]],[4,"亀井町","か",[[0,41]]],[4,"川面","か",[[0,43],[1,43],[2,43],[3,43],[4,43],[5,43],[6,43]]],[4,"清荒神","か",[[1,43],[2,43],[3,43],[4,43],[5,43]]],[4,"切畑","か",[[0,[{"c":43,"t":"字長尾山11～13番地","r":[[11,13]],"z":["長尾山"]},{"c":45,"t":"字長尾山4番地","r":[[4,4]],"z":["長尾山"]},{"c":46,"t":"字長尾山1～3番地、5～8番地、10番地、17番地","r":[[1,3],[5,8],[10,10],[17,17]],"z":["長尾山"]},{"c":47,"t":"字長尾山のほかの番地と、字長尾山以外の切畑","e":1}]]]],[4,"口谷西","か",[[1,45],[2,45],[3,45]]],[4,"口谷東","か",[[1,45],[2,45],[3,45]]],[4,"蔵人","か",[[0,42]]],[4,"向月町","か",[[0,44]]],[4,"香合新田","か",[[0,47]]],[4,"光明町","か",[[0,41]]],[4,"寿町","か",[[0,44]]],[4,"小浜","か",[[1,44],[2,44],[3,44],[4,44],[5,44]]],[4,"駒の町","か",[[0,41]]],[4,"御所の前町","か",[[0,41]]],[4,"御殿山","か",[[1,43],[2,43],[3,43],[4,43]]],[4,"境野","さ",[[0,47]]],[4,"栄町","さ",[[1,43],[2,43],[3,43]]],[4,"逆瀬川","さ",[[1,42],[2,42]]],[4,"逆瀬台","さ",[[1,42],[2,42],[3,42],[4,42],[5,42],[6,42]]],[4,"桜ガ丘","さ",[[0,43]]],[4,"芝辻新田","さ",[[0,47]]],[4,"下佐曽利","さ",[[0,47]]],[4,"新明和町","さ",[[0,41]]],[4,"寿楽荘","さ",[[0,42]]],[4,"末成町","さ",[[0,41]]],[4,"末広町","さ",[[0,42]]],[4,"すみれガ丘","さ",[[1,43],[2,43],[3,43],[4,43]]],[4,"大成町","た",[[0,41]]],[4,"高司","た",[[1,41],[2,41],[3,41],[4,41],[5,41]]],[4,"高松町","た",[[0,41]]],[4,"谷口町","た",[[0,41]]],[4,"玉瀬","た",[[0,47]]],[4,"千種","た",[[1,42],[2,42],[3,42],[4,42]]],[4,"長寿ガ丘","た",[[0,42]]],[4,"月見山","た",[[1,42],[2,42]]],[4,"鶴の荘","た",[[0,44]]],[4,"塔の町","た",[[0,41]]],[4,"東洋町","た",[[0,41]]],[4,"中州","な",[[1,42],[2,42]]],[4,"中筋","な",[[0,[{"c":46,"t":"字長尾山9番地","r":[[9,9]],"z":["長尾山"]},{"c":45,"t":"字長尾山9番地以外","e":1}]],[1,45],[2,45],[3,45],[4,45],[5,45],[6,45],[7,45],[8,45],[9,45]]],[4,"中筋山手","な",[[1,45],[2,45],[3,45],[4,45],[5,45],[6,45],[7,[{"c":46,"t":"4～20番","r":[[4,20]]},{"c":45,"t":"4～20番以外","e":1}]]]],[4,"中野町","な",[[0,41]]],[4,"中山桜台","な",[[1,46],[2,46],[3,46],[4,46],[5,46],[6,46],[7,46]]],[4,"中山五月台","な",[[1,46],[2,46],[3,46],[4,46],[5,46],[6,46],[7,46]]],[4,"中山荘園","な",[[0,43]]],[4,"中山台","な",[[1,46],[2,46]]],[4,"中山寺","な",[[0,45],[1,45],[2,45],[3,[{"c":43,"t":"4～6番","r":[[4,6]]},{"c":45,"t":"4～6番以外","e":1}]]]],[4,"長尾台","な",[[1,46],[2,46]]],[4,"長尾町","な",[[0,45]]],[4,"長谷","な",[[0,47]]],[4,"仁川旭ガ丘","な",[[0,41]]],[4,"仁川うぐいす台","な",[[0,41]]],[4,"仁川北","な",[[1,41],[2,41],[3,41]]],[4,"仁川清風台","な",[[0,41]]],[4,"仁川高台","な",[[1,41],[2,41]]],[4,"仁川高丸","な",[[1,41],[2,41],[3,41]]],[4,"仁川台","な",[[0,41]]],[4,"仁川団地","な",[[0,41]]],[4,"仁川月見ガ丘","な",[[0,41]]],[4,"仁川宮西町","な",[[0,41]]],[4,"野上","な",[[1,42],[2,42],[3,42],[4,42],[5,42],[6,42]]],[4,"波豆","は",[[0,47]]],[4,"花屋敷荘園","は",[[1,46],[2,46],[3,46],[4,46]]],[4,"花屋敷つつじガ丘","は",[[0,46]]],[4,"花屋敷松ガ丘","は",[[0,46]]],[4,"花屋敷緑ガ丘","は",[[0,46]]],[4,"光ガ丘","は",[[1,42],[2,42]]],[4,"雲雀丘","は",[[1,46],[2,46],[3,46],[4,46]]],[4,"雲雀丘山手","は",[[1,46],[2,46]]],[4,"平井","は",[[1,45],[2,45],[3,45],[4,45],[5,45],[6,45],[7,45]]],[4,"平井山荘","は",[[0,46]]],[4,"福井町","は",[[0,41]]],[4,"ふじガ丘","は",[[0,46]]],[4,"宝松苑","は",[[0,42]]],[4,"宝梅","は",[[1,42],[2,42],[3,42]]],[4,"星の荘","は",[[0,44]]],[4,"米谷","ま",[[0,43],[1,[{"c":44,"t":"13・14番、21～40番","r":[[13,14],[21,40]]},{"c":43,"t":"上記以外","e":1}]],[2,43]]],[4,"三笠町","ま",[[0,44]]],[4,"美座","ま",[[1,44],[2,44]]],[4,"南口","ま",[[1,42],[2,42]]],[4,"南ひばりガ丘","ま",[[1,45],[2,45],[3,45]]],[4,"宮の町","ま",[[0,43]]],[4,"美幸町","ま",[[0,41]]],[4,"武庫川町","ま",[[0,43]]],[4,"武庫山","ま",[[1,42],[2,42]]],[4,"売布","ま",[[1,43],[2,43],[3,43],[4,43]]],[4,"売布ガ丘","ま",[[0,43]]],[4,"売布きよしガ丘","ま",[[0,43]]],[4,"売布自由ガ丘","ま",[[0,43]]],[4,"売布東の町","ま",[[0,43]]],[4,"売布山手町","ま",[[0,43]]],[4,"紅葉ガ丘","ま",[[0,42]]],[4,"社町","や",[[0,42]]],[4,"山手台西","や",[[1,46],[2,46],[3,46],[4,46]]],[4,"山手台東","や",[[1,46],[2,46],[3,46],[4,46],[5,46]]],[4,"山本台","や",[[1,46],[2,46],[3,46]]],[4,"山本中","や",[[1,45],[2,45],[3,45]]],[4,"山本西","や",[[1,45],[2,45],[3,45]]],[4,"山本野里","や",[[1,45],[2,45],[3,45]]],[4,"山本東","や",[[1,45],[2,45],[3,45]]],[4,"山本丸橋","や",[[1,45],[2,45],[3,45],[4,45]]],[4,"山本南","や",[[1,45],[2,45],[3,45]]],[4,"弥生町","や",[[0,44]]],[4,"ゆずり葉台","や",[[1,42],[2,42],[3,42]]],[4,"湯本町","や",[[0,42]]],[5,"朝日ケ丘町","あ",[[0,28]]],[5,"伊勢町","あ",[[0,29]]],[5,"岩園町","あ",[[0,28]]],[5,"打出小槌町","あ",[[0,29]]],[5,"打出町","あ",[[0,31]]],[5,"大原町","あ",[[0,27]]],[5,"大桝町","あ",[[0,29]]],[5,"奥池町","あ",[[0,27]]],[5,"奥池南町","あ",[[0,27]]],[5,"奥山","あ",[[0,27]]],[5,"海洋町","か",[[0,30]]],[5,"春日町","か",[[0,31]]],[5,"上宮川町","か",[[0,27]]],[5,"川西町","か",[[0,29]]],[5,"公光町","か",[[0,29]]],[5,"楠町","か",[[0,28]]],[5,"呉川町","か",[[0,29]]],[5,"剣谷","か",[[0,27]]],[5,"三条町","さ",[[0,27]]],[5,"三条南町","さ",[[0,27]]],[5,"潮見町","さ",[[0,30]]],[5,"清水町","さ",[[0,27]]],[5,"城山","さ",[[0,null]]],[5,"親王塚町","さ",[[0,28]]],[5,"涼風町","さ",[[0,30]]],[5,"精道町","さ",[[0,29]]],[5,"高浜町","た",[[0,31]]],[5,"竹園町","た",[[0,29]]],[5,"大東町","た",[[0,31]]],[5,"茶屋之町","た",[[0,29]]],[5,"月若町","た",[[0,27]]],[5,"津知町","た",[[0,29]]],[5,"業平町","な",[[0,27]]],[5,"南宮町","な",[[0,31]]],[5,"新浜町","な",[[0,31]]],[5,"西芦屋町","な",[[0,27]]],[5,"西蔵町","な",[[0,29]]],[5,"西山町","な",[[0,27]]],[5,"浜芦屋町","は",[[0,29]]],[5,"浜風町","は",[[0,31]]],[5,"浜町","は",[[0,29]]],[5,"東芦屋町","は",[[0,27]]],[5,"東山町","は",[[0,28]]],[5,"平田北町","は",[[0,29]]],[5,"平田町","は",[[0,29]]],[5,"船戸町","は",[[0,27]]],[5,"前田町","ま",[[0,27]]],[5,"松ノ内町","ま",[[0,27]]],[5,"松浜町","ま",[[0,29]]],[5,"翠ケ丘町","ま",[[0,28]]],[5,"緑町","ま",[[0,30]]],[5,"南浜町","ま",[[0,30]]],[5,"宮川町","ま",[[0,29]]],[5,"宮塚町","ま",[[0,29]]],[5,"山芦屋町","や",[[0,27]]],[5,"山手町","や",[[0,27]]],[5,"陽光町","や",[[0,30]]],[5,"六麓荘町","ら",[[0,28]]],[5,"若葉町","わ",[[0,30]]],[5,"若宮町","わ",[[0,29]]]]};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
KIT.style();ROOT.classList.add('kitr');
const fv=KIT.favs('hks-fav'),fid=i=>D.c[i][0]+D.c[i][1];
ROOT.innerHTML=`<style>
#hks{color-scheme:light;--bg:#fff;--ink:#333;--sub:#666;--line:#e8dcc0;--band:#8c6d2c;--coral:#c9501f;--chip:#fbf6ea;--ok:#0f6b50;--okbg:#e3f5ee;--warn:#7a4f00;--warnbg:#fff3d6;background:var(--bg);color:var(--ink);font:17px/1.65 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;overflow-x:clip}
#hks *{box-sizing:border-box;min-width:0}#hks [hidden]{display:none!important}
#hks :is(h1,h2,h3){border:0;padding:0;background:none;letter-spacing:normal;text-align:left;font-family:inherit}#hks :is(h1,h2,h3)::before,#hks :is(h1,h2,h3)::after{content:none}#hks :is(ul,dl,dt,dd,figure,p,li){background:none;border:0;box-shadow:none}#hks :is(li,dt,dd)::before{content:none}#hks button{appearance:none;letter-spacing:normal;text-transform:none;box-shadow:none}
#hks .w{max-width:960px;margin:0 auto;padding:0 max(4vw,16px)}
#hks .top{background:var(--band);color:#fff;padding:28px 0 34px}
#hks h1{font-weight:900;margin:0 0 6px;font-size:clamp(26px,4.6vw,38px);line-height:1.2;color:#fff}
#hks .top p{margin:0;color:#fdf6e6;max-width:44em}
#hks h2{color:var(--ink);font-size:21px;margin:28px 0 10px;line-height:1.35}
#hks .find{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin-top:-18px;box-shadow:0 8px 24px rgba(90,74,31,.10)}
#hks label[for]{font-weight:700;display:block}
#hks input[type=text]{width:100%;font:inherit;font-size:18px;min-height:54px;border:2px solid #b9a06a;border-radius:12px;padding:8px 14px;margin-top:6px;background:#fff;color:var(--ink)}
#hks .hint{font-size:14px;color:var(--sub);margin:6px 0 0}
#hks .or{display:flex;align-items:center;gap:12px;color:var(--sub);font-size:15px;margin:18px 0 10px}#hks .or::before,#hks .or::after{content:"";flex:1;border-top:1px solid var(--line)}
#hks .chips{display:flex;flex-wrap:wrap;gap:8px}
#hks button{font:inherit;cursor:pointer;color:var(--ink)}
#hks .chip{border:1.5px solid var(--line);background:var(--chip);border-radius:999px;padding:8px 16px;min-height:46px}
#hks .chip[aria-pressed=true]{background:var(--band);border-color:var(--band);color:#fff;font-weight:700}
#hks .step{margin-top:16px}#hks .step>b{display:block;margin-bottom:8px}
#hks .kana .chip{min-width:46px;padding:8px 12px;border-radius:10px}
#hks :is(button,input,a):focus-visible{outline:3px solid var(--coral);outline-offset:2px}
#hks .msg{border-radius:12px;padding:12px 16px;margin:16px 0 0}#hks .msg.ok{background:var(--okbg);color:var(--ok)}#hks .msg.am{background:var(--warnbg);color:var(--warn)}
#hks .card{border:2px solid var(--band);border-radius:16px;margin:14px 0 0;overflow:hidden;background:#fff}
#hks .card .cond{background:var(--band);color:#fff;padding:8px 18px;font-weight:700}
#hks .card .in{padding:18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 24px}
#hks .card h3{margin:0;font-size:23px;line-height:1.3}
#hks .tel{font-size:30px;font-weight:700;color:var(--coral)!important;text-decoration:none;line-height:1.3;white-space:nowrap}
#hks dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:10px 0 0}#hks dt{color:var(--sub)}#hks dd{margin:0}
#hks .qrs{display:flex;gap:14px}#hks .qrs figure{margin:0;text-align:center;font-size:14px;color:var(--sub);width:124px}#hks .qrs img{display:block;width:124px;height:124px;border:1px solid var(--line);border-radius:8px;padding:4px;background:#fff}
#hks .btn{display:inline-flex;align-items:center;border:2px solid var(--coral);color:var(--coral);background:#fff;border-radius:12px;padding:8px 18px;min-height:46px;font-weight:700;text-decoration:none}
#hks .win{background:var(--chip);border-radius:14px;padding:14px 18px;margin-top:16px}#hks .win p{margin:0}
#hks .note{font-size:14px;color:var(--sub);line-height:1.75}#hks .note li{margin:4px 0}#hks .note a{color:inherit;overflow-wrap:anywhere}
#hks .warn2{color:var(--warn);font-weight:700}
#hks .mb{margin:12px 0 0}#hks .call{display:none}#hks .wtel{font-weight:700;color:var(--coral)!important;font-size:20px;white-space:nowrap}
#hks .area{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px}#hks .area b{display:block;font-size:14px;color:var(--sub);margin-bottom:4px}#hks .area ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 14px;font-size:13px;line-height:1.6}#hks .area li{margin:0;overflow-wrap:anywhere}
#hks .urls{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px;font-size:15px}#hks .urls p{margin:0 0 8px}#hks .urls b{display:block;font-size:14px;color:var(--sub)}#hks .urls a{color:#1a56b0;overflow-wrap:anywhere}
@media (hover:none) and (pointer:coarse){#hks .tel{display:block;background:var(--coral);color:#fff!important;border-radius:14px;padding:10px 18px 12px;margin:10px 0 0;text-align:center}#hks .call{display:block;font-size:15px;font-weight:400}#hks .wtel{display:inline-flex;align-items:center;min-height:48px}}
@media(max-width:640px){#hks .card .in{grid-template-columns:minmax(0,1fr)}#hks .qrs{justify-content:center}#hks .tel{font-size:28px}}
#hks .ck{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;cursor:pointer;margin-top:12px}#hks .ck input,#hks .kit-print input{width:20px;height:20px;min-height:0;margin:0;padding:0;accent-color:var(--coral);flex:none}
#hks .kit-print{margin:18px 0 0}#hks .kit-print h2{margin:0;font-size:17px;color:#5a4a1f}#hks .kit-print label{font-weight:400}#hks .kit-print .kit-go{background:var(--coral);color:#fff}#hks .kit-print .kit-dl{border-color:var(--coral);color:var(--coral)}
#hks .fav{color:var(--coral);border-color:var(--coral);min-height:46px;border-width:2px;font-size:15px}#hks .fav[aria-pressed=true]{background:var(--coral);color:#fff}#hks .mb{display:flex;flex-wrap:wrap;gap:10px}#hks .fav .w{max-width:none;margin:0;padding:0}#hks :is(.fav,.kit-go,.kit-dl){font-weight:700}
</style>
<div class="top"><div class="w"><h1>担当の地域包括支援センターをさがす</h1><p>介護の相談や、要介護認定の申請の代行をお願いできる窓口です。担当は住所で決まっています。いまは${D.cities.join('・')}に対応しています。</p></div></div>
<div class="w"><div class="find">
<label for="hq">住所を入れてさがす</label><input id="hq" type="text" autocomplete="off" placeholder="例：尼崎市立花町3丁目12番">
<p class="hint">入れた住所は、この端末の中だけで使います。保存も送信もしません。</p>
<div class="or">または、えらんでさがす</div>
<div class="step"><b>市</b><div class="chips" id="hc"></div></div>
<div class="step" id="hs2" hidden><b>町名の最初の文字</b><div class="chips kana" id="hk"></div></div>
<div class="step" id="hs3" hidden><b>町名</b><div class="chips" id="ht"></div></div>
<div class="step" id="hs4" hidden><b>丁目</b><div class="chips" id="hh"></div></div>
<label class="ck"><input type="checkbox" id="hfav"> お気に入り ♥ だけ表示（<span id="hfn">0</span>件）</label>
</div>
<div id="hr" aria-live="polite"></div>
${KIT.printPanel(4)}
<h2>ご利用の前に</h2>
<ul class="note"><li>要介護認定の申請先は、お住まいの市の介護保険の担当課です。地域包括支援センターは、相談を受け、本人や家族に代わって申請の手続きをします。</li>
<li>この検索は、公開されている資料をもとにした目安です。担当の区域や電話番号は変わることがあります。訪ねる前に、必ず電話で確かめてください。</li>
<li>お気に入りは、この端末のブラウザにだけ保存します。送信はしません。ブラウザの閲覧データを消すと、お気に入りも消えます。</li>
<li>この検索の情報は、AIを使って公開されている資料から集めて整理しています。資料を確かめた日：${D.at}</li></ul>
<h2>もとにした資料</h2><ul class="note" id="hsrc"></ul></div>`;
const $=s=>ROOT.querySelector(s);
$('#hsrc').innerHTML='<li><a href="https://web.pref.hyogo.lg.jp/kf05/hw18_000000027.html" target="_blank" rel="noopener">兵庫県「地域包括支援センター一覧表」（2026年4月1日時点）</a></li>'+D.cities.map(c=>D.src[c].map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')).join('')+'<li>市の介護保険の窓口の電話番号：兵庫県「介護保険に関する相談の窓口」（2024年4月16日更新）と各市の資料</li><li>町名の一覧：<a href="https://github.com/geolonia/japanese-addresses" target="_blank" rel="noopener">Geolonia 住所データ</a>（CC BY 4.0）を加工して使用</li>';
const T=D.t.map(([c,n,g,ch])=>({c,n,g,ch:new Map(ch)}));
// ---------- 住所の読み取り ----------
const KJ='一二三四五六七八九十';
const kjn=s=>s.length===1?KJ.indexOf(s)+1:s[0]==='十'?11+KJ.indexOf(s[1]):0;
const nz=s=>String(s).normalize('NFKC').replace(/\s/g,'').replace(/[ヶヵ]/g,'ケ').replace(/が丘/g,'ガ丘').replace(/が滝/g,'ガ滝').replace(/鶯/g,'鴬').replace(/劔|劍/g,'剣').replace(/[‐‑‒–—―−ー](?=\d)/g,'-');
T.forEach(t=>t.k=nz(t.n));
function read(q){
  let s=nz(q).replace(/^〒?\d{3}-?\d{4}/,'').replace(/^兵庫県/,'');let city=-1;
  D.cities.forEach((c,i)=>{const p=s.indexOf(c);if(p>=0&&p<5){city=i;s=s.slice(p+c.length)}});
  const dai=/^大字/.test(s);s=s.replace(/^大字/,'');if(!s)return {city};
  const hit=T.filter(t=>(city<0||t.c===city)&&s.startsWith(t.k));
  const L=Math.max(0,...hit.map(t=>t.k.length)),best=hit.filter(t=>t.k.length===L);
  if(!best.length){const part=T.filter(t=>(city<0||t.c===city)&&t.k.startsWith(s));return {city,part}}
  if(best.length>1)return {city,part:best,rest:s.slice(L)};
  const a=tail(best[0],s.slice(L));if(dai&&a.ch==null&&best[0].ch.has(0))a.ch=0;return {city:best[0].c,t:best[0],...a};
}
function tail(t,r){
  r=r.replace(/([一二三四五六七八九十]{1,2})(?=丁目|番|-)/g,(m,a)=>kjn(a)||m);
  let ch=null,m;const has=[...t.ch.keys()].filter(x=>x>0);
  if(m=/^(\d+)丁目?/.exec(r)){ch=+m[1];r=r.slice(m[0].length)}
  else if(has.length&&(m=/^(\d+)(-|$)/.exec(r))&&t.ch.has(+m[1])){ch=+m[1];r=r.slice(m[0].length)}
  else if(t.ch.has(0)&&(!has.length||r))ch=0;
  const az=(/^字?([^\d\-]+)/.exec(r)||[])[1]||'';r=r.replace(/^-/,'').slice(az?r.indexOf(az)+az.length:0);
  const n=/^-?(\d+)(?:番地の?|番|-|の)?(\d+)?/.exec(r)||[];
  return {ch,az:az.replace(/^字/,''),ban:n[1]?+n[1]:null,go:n[2]?+n[2]:null};
}
// 分かれている所：番・号から決められれば1つ、決められなければ候補を全部返す
function judge(parts,a){
  if(!Array.isArray(parts))return {list:[{c:parts}],sure:true};
  const all={list:parts,sure:false},z=parts.some(p=>p.z);
  if(z&&!a.az)return all;
  let maybe=false;
  for(const p of parts){
    if(p.e&&!p.r)continue;
    if(p.z&&!p.z.some(x=>a.az.includes(x)))continue;
    if(p.z&&!p.r)return {list:[p],sure:true};
    if(a.ban==null)return all;
    for(const [f,l,gf,gl] of p.r||[]){if(a.ban<f||a.ban>l)continue;if(gf==null)return maybe?all:{list:[p],sure:true};if(a.go==null)maybe=true;else if(a.go>=gf&&a.go<=gl)return {list:[p],sure:true}}
  }
  if(maybe)return all;
  const e=parts.find(p=>p.e);if(!e)return all;
  if(a.ban==null&&!z)return all;
  // 号まで決まっている番なのに、どの範囲にも入らないときは決めつけない
  if(e.r&&e.r.some(([f,l,g])=>g!=null&&a.ban>=f&&a.ban<=l))return all;
  return {list:[e],sure:true};
}
// ---------- 表示 ----------
const qr=u=>{try{const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(u)));q.make();return q.createDataURL(6,2)}catch(e){return ''}};
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
function center(i){let [city,name,zip,addr,tel,fax,hours,page,area]=D.c[i],extra='';
  if(name.endsWith('山口')&&city==='西宮市'){if(today>='2027-02-01'){zip='651-1412';addr='山口町下山口5丁目2-14 西宮山口JAセンター内'}else extra='2027年2月1日から、西宮市山口町下山口5丁目2-14（西宮山口JAセンター内）へ移ります。電話番号は変わりません。'}
  return {city,name,zip,addr,tel,fax,hours,page,area,extra}}
function card(p){const c=center(p.c),full='兵庫県'+c.city+c.addr,map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+c.city+c.addr.split(' ')[0]),tl='tel:'+c.tel.replace(/-/g,'');
  return `<article class="card">${p.t?`<div class="cond">${esc(p.t)}</div>`:''}<div class="in"><div><h3>${esc(c.name)}</h3><a class="tel" href="${tl}" aria-label="${esc(c.name)}に電話をかける ${esc(c.tel)}"><span class="call">押すと電話をかけます</span>${esc(c.tel)}</a><dl><dt>場所</dt><dd>〒${esc(c.zip)} ${esc(full)}</dd>${c.hours?`<dt>受付</dt><dd>${esc(c.hours)}（祝日・年末年始は電話で確認）</dd>`:'<dt>受付</dt><dd>電話で確認してください</dd>'}${c.fax?`<dt>FAX</dt><dd>${esc(c.fax)}</dd>`:''}</dl>${c.extra?`<p class="warn2">${esc(c.extra)}</p>`:''}<p class="mb"><a class="btn" href="${esc(map)}" target="_blank" rel="noopener">地図をひらく</a>${KIT.favBtn(fid(p.c),fv.has(fid(p.c)))}</p></div><div class="qrs"><figure><img src="${qr(map)}" alt="地図のQRコード">地図</figure><figure><img src="${qr(tl)}" alt="電話をかけるQRコード">電話をかける</figure></div><div class="area"><b>このセンターが担当する地区</b><ul>${c.area.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="urls">${(c.page[0]==1?[['このセンターのページ',c.page[1]]]:c.page[0]==2?[[c.city+'の公式ページ（地域包括支援センターの案内）',c.page[2]],['運営法人の案内（ほかのセンターと同じページ）',c.page[1]]]:[[c.city+'の公式ページ（地域包括支援センターの案内）',c.page[1]]]).map(([t,u])=>`<p><b>${esc(t)}</b><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></p>`).join('')}<p><b>地図のURL</b><a href="${esc(map)}" target="_blank" rel="noopener">${esc(decodeURI(map))}</a></p></div></div></article>`}
const win=ci=>{const c=D.cities[ci],[t,n]=D.win[c];return `<div class="win"><p><b>要介護認定の申請先・区域の確認：${esc(c)}の介護保険の担当課</b><br>${esc(n)} <a class="wtel" href="tel:${t.replace(/-/g,'')}">${esc(t)}</a></p></div>`};
function show(t,a){
  const v=t.ch.get(a.ch),nm=D.cities[t.c]+t.n+(a.ch?a.ch+'丁目':'')+(a.az||'')+(a.ban!=null?a.ban+'番'+(a.go!=null?a.go+'号':''):'');
  if(v==null){$('#hr').innerHTML=`<h2>${esc(nm)}</h2><p class="msg am">公開されている資料では、担当を確かめられませんでした。下の窓口に電話で聞いてください。</p>${win(t.c)}`;return}
  const j=judge(v,a),n1=Array.isArray(v)&&v.some(p=>p.n);
  $('#hr').innerHTML=`<h2>${esc(nm)}の担当</h2>${j.sure?(Array.isArray(v)?`<p class="msg ok">番地から担当を選びました。住所が下の範囲に入っているか、確かめてください。</p>`:''):`<p class="msg am">ここは番地などによって担当が分かれます。住所に当てはまるほうをご覧ください。分からないときは、どちらかに電話で確かめてください。</p>`}${n1?'<p class="msg am">302番地と303番地は、県と市の資料で担当の書き方が違います。電話で確かめてください。</p>':''}${j.list.map(card).join('')}${win(t.c)}`;cur=j.list;counts();
}
// ---------- えらんでさがす ----------
const S={c:-1,g:'',t:null,h:null};
const press=(box,v)=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))));
const btns=(l,cur)=>l.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(t)}</button>`).join('');
// ---------- お気に入り・印刷 ----------
let cur=[];
const favL=()=>D.c.map((c,i)=>({c:i})).filter(p=>fv.has(fid(p.c)));
function counts(){const n=favL().length;$('#hfn').textContent=n;KIT.panelCounts(ROOT,{all:D.c.length,fav:n,shown:cur.length})}
function favView(){cur=favL();$('#hr').innerHTML=`<h2>お気に入り ${cur.length}件</h2>${cur.length?cur.map(card).join(''):'<p class="msg am">まだありません。検索の結果で「♡ お気に入り」を押すと、ここに出ます。</p>'}`;counts()}
$('#hfav').addEventListener('change',e=>{if(e.target.checked)favView();else if($('#hq').value.trim())typed();else{draw();if(S.t&&S.h!=null)show(S.t,{ch:S.h,az:'',ban:null,go:null});else $('#hr').innerHTML=''}});
$('#hr').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;const on=fv.toggle(b.dataset.fav);KIT.setFav(b,on);if($('#hfav').checked&&!on)favView();else counts()});
function cell(p){const c=center(p.c),a=c.city+c.addr,[t,n]=D.win[c.city],pg=c.page[0]==2?c.page[2]:c.page[1];
  return `<div class="tg"><span>${esc(c.city)}</span><span>地域包括支援センター</span></div><div class="t">${esc(c.name)}</div><div class="hl">電話 ${esc(c.tel)}</div>${p.t?`<div class="r"><b>範囲</b>${esc(p.t)}</div>`:''}<div class="r"><b>場所</b>〒${esc(c.zip)} 兵庫県${esc(a)}</div><div class="r"><b>受付</b>${c.hours?esc(c.hours)+'（祝日・年末年始は電話で確認）':'電話で確認してください'}</div>${c.fax?`<div class="r"><b>FAX</b>${esc(c.fax)}</div>`:''}${c.extra?`<div class="r"><b>移転</b>${esc(c.extra)}</div>`:''}<div class="r"><b>要介護認定の申請先</b>${esc(n)} ${esc(t)}</div><div class="o"><b>担当する地区</b> ${esc(c.area.join('、'))}</div>${KIT.cellQrs([['地図','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('兵庫県'+c.city+c.addr.split(' ')[0])],['電話をかける','tel:'+c.tel.replace(/-/g,'')],['公式ページ',pg]],esc(pg))}`}
ROOT.querySelectorAll('.kit-go,.kit-dl').forEach(b=>b.addEventListener('click',()=>{
  const m=(ROOT.querySelector('[name^=kitpm]:checked')||{}).value||'shown';
  KIT.openPrint({dl:b.classList.contains('kit-dl'),items:m==='all'?D.c.map((c,i)=>({c:i})):m==='fav'?favL():cur,cell,per:4,label:{all:'すべて',fav:'お気に入りのみ',shown:'いま表示しているもの'}[m],title:'地域包括支援センター',file:'地域包括支援センター',note:'訪ねる前に電話で確かめてください'})}));
function draw(){
  cur=[];$('#hfav').checked=false;counts();
  $('#hc').innerHTML=btns(D.cities.map((c,i)=>[i,c]),S.c);
  const tw=T.filter(t=>t.c===S.c);$('#hs2').hidden=S.c<0;
  $('#hk').innerHTML=btns([...'あかさたなはまやらわ'].filter(g=>tw.some(t=>t.g===g)).map(g=>[g,g]),S.g);
  const l=tw.filter(t=>t.g===S.g);$('#hs3').hidden=!S.g;$('#ht').innerHTML=btns(l.map(t=>[T.indexOf(t),t.n]),S.t?T.indexOf(S.t):'');
  const ch=S.t?[...S.t.ch.keys()]:[];$('#hs4').hidden=ch.length<2&&!(ch.length===1&&ch[0]>0);
  $('#hh').innerHTML=btns(ch.map(h=>[h,h?h+'丁目':'丁目なし（大字）']),S.h);
}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#hq').value='';const v=b.dataset.v;fn(v);draw();$(id).querySelector(`[data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true});if(S.t&&S.h!=null)show(S.t,{ch:S.h,az:'',ban:null,go:null});else $('#hr').innerHTML=''});
const setT=t=>{S.t=t;S.c=t.c;S.g=t.g;const k=[...t.ch.keys()];S.h=k.length===1?k[0]:null};
pick('#hc',v=>{Object.assign(S,{c:+v,g:'',t:null,h:null})});pick('#hk',v=>{Object.assign(S,{g:v,t:null,h:null})});pick('#ht',v=>setT(T[+v]));pick('#hh',v=>{S.h=+v});
function typed(){
  const q=$('#hq').value;if(!q.trim()){Object.assign(S,{c:-1,g:'',t:null,h:null});draw();$('#hr').innerHTML='';return}
  const a=read(q);
  if(a.t){setT(a.t);if(a.ch!=null)S.h=a.ch;draw();
    if(S.h!=null&&a.t.ch.has(S.h))show(a.t,{...a,ch:S.h});
    else $('#hr').innerHTML=`<p class="msg am">${esc(D.cities[a.t.c]+a.t.n)}の「丁目」を入れるか、上からえらんでください。</p>`;return}
  Object.assign(S,{c:a.city,g:'',t:null,h:null});draw();
  const l=(a.part||[]).slice(0,24);
  $('#hr').innerHTML=l.length?`<div class="step"><b>この町名ですか</b><div class="chips" id="hg">${btns(l.map(t=>[T.indexOf(t),D.cities[t.c]+t.n]),'')}</div></div>`:q.trim().length<2&&a.city<0||a.city>=0&&!a.part?'':`<p class="msg am">見つかりませんでした。市の名前から入れるか、上からえらんでください。いまは${esc(D.cities.join('・'))}だけに対応しています。</p>`;
  $('#hg')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=T[+b.dataset.v];$('#hq').value=D.cities[t.c]+t.n+(a.rest||'');typed()});
}
let comp=false;const hq=$('#hq');hq.addEventListener('compositionstart',()=>comp=true);hq.addEventListener('compositionend',()=>{comp=false;typed()});hq.addEventListener('input',()=>{if(!comp)typed()});
hq.addEventListener('keydown',e=>{if(e.key==='Enter'&&!comp)$('#hr').scrollIntoView({block:'start',behavior:'smooth'})});
draw();
})();
