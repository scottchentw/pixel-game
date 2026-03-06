const SHEET_QUESTIONS = '題目';
const SHEET_ANSWERS = '回答';

function doGet(e) {
  try {
    const count = parseInt(e.parameter.count, 10) || 5;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_QUESTIONS);
    
    if (!sheet) {
      throw new Error(`找不到工作表：${SHEET_QUESTIONS}`);
    }
    
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({ error: '找不到任何題目' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // index 0 is headers
    const questionsData = data.slice(1);
    
    // 隨機打亂題目
    questionsData.sort(() => Math.random() - 0.5);
    const selectedQuestions = questionsData.slice(0, count);
    
    const result = selectedQuestions.map(row => {
      return {
        id: String(row[0]),
        question: row[1],
        options: {
          A: String(row[2]),
          B: String(row[3]),
          C: String(row[4]),
          D: String(row[5])
        }
      };
    });
    
    return ContentService.createTextOutput(JSON.stringify({ success: true, data: result }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    // 解決 CORS preflight 問題：前端以 text/plain 傳送 JSON 字串
    const payload = JSON.parse(e.postData.contents);
    const { id, answers, passThreshold } = payload;
    
    if (!id) {
       throw new Error('缺少使用者 ID');
    }
    
    // 1. 計算分數
    const qSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_QUESTIONS);
    if (!qSheet) {
      throw new Error(`找不到工作表：${SHEET_QUESTIONS}`);
    }
    
    const qData = qSheet.getDataRange().getValues();
    const answerMap = {};
    for (let i = 1; i < qData.length; i++) {
        // qData[i][0] is 題號, qData[i][6] is 解答
        answerMap[String(qData[i][0])] = String(qData[i][6]);
    }
    
    let correctCount = 0;
    answers.forEach(ans => {
      if (answerMap[String(ans.id)] === String(ans.answer)) {
        correctCount++;
      }
    });
    
    const passed = correctCount >= (passThreshold || 0);

    // 2. 更新「回答」表
    let aSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_ANSWERS);
    if (!aSheet) {
      // 找不到工作表時自動建立
      aSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(SHEET_ANSWERS);
      aSheet.appendRow(['ID', '闖關次數', '總分', '最高分', '第一次通關分數', '花了幾次通關', '最近遊玩時間']);
    } else if (aSheet.getLastRow() === 0) {
      aSheet.appendRow(['ID', '闖關次數', '總分', '最高分', '第一次通關分數', '花了幾次通關', '最近遊玩時間']);
    }
    
    const aData = aSheet.getDataRange().getValues();
    
    let rowIndex = -1;
    for (let i = 1; i < aData.length; i++) {
      if (String(aData[i][0]) === String(id)) {
        rowIndex = i + 1; // getRange 使用 1-based index
        break;
      }
    }
    
    const now = new Date();
    
    if (rowIndex === -1) {
      // 新玩家
      aSheet.appendRow([
        id, 
        1, // 闖關次數
        correctCount, // 總分
        correctCount, // 最高分
        passed ? correctCount : '', // 第一次通關分數
        passed ? 1 : '', // 花了幾次通關
        now // 最近遊玩時間
      ]);
    } else {
      // 舊玩家：更新數據
      const rowData = aData[rowIndex - 1]; // 0-based index for array
      const currentPlayCount = parseInt(rowData[1] || 0, 10);
      const currentTotalScore = parseInt(rowData[2] || 0, 10);
      const currentMaxScore = parseInt(rowData[3] || 0, 10);
      const firstPassScore = rowData[4]; // 第一次通關分數
      
      const newPlayCount = currentPlayCount + 1;
      const newTotalScore = currentTotalScore + correctCount;
      const newMaxScore = Math.max(currentMaxScore, correctCount);
      
      aSheet.getRange(rowIndex, 2).setValue(newPlayCount); // 闖關次數
      aSheet.getRange(rowIndex, 3).setValue(newTotalScore); // 總分
      aSheet.getRange(rowIndex, 4).setValue(newMaxScore); // 最高分
      aSheet.getRange(rowIndex, 7).setValue(now); // 最近遊玩時間
      
      // 如果之前未通關，而且這次通關了，就記錄第一次通關的數據
      if (String(firstPassScore) === '' && passed) {
        aSheet.getRange(rowIndex, 5).setValue(correctCount); // 第一次通關分數
        aSheet.getRange(rowIndex, 6).setValue(newPlayCount); // 花了幾次通關
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      score: correctCount,
      passed: passed
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
