const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');

const app = express();
const port = 3000;

// Supabase 설정 (본인의 URL과 키로 교체!)
const supabaseUrl = 'https://bxzdzrcxkdidocutwbhs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ4emR6cmN4a2RpZG9jdXR3YmhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0NzUyMTAsImV4cCI6MjA3NDA1MTIxMH0.rsU1efk9VRYosK2w9pxzZtKjCo0RusaNBhkYuvxd2go';
const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());

// 검색 API: 사용자가 키워드를 입력하면 실행되는 부분
app.get('/search', async (req, res) => {
    const keyword = req.query.keyword;

    if (!keyword) {
        return res.status(400).json({ error: '키워드를 입력해주세요.' });
    }

    // Supabase에서 '질문내용'에 키워드가 포함된 데이터를 찾습니다.
    const { data, error } = await supabase
        .from('dasan_calls')
        .select('민원분야')
        .ilike('질문내용', `%${keyword}%`);

    if (error) {
        console.error('Supabase query error:', error);
        return res.status(500).json({ error: '데이터 조회 중 오류가 발생했습니다.' });
    }

    // 찾은 데이터에서 '민원분야'별로 몇 개인지 세어봅니다.
    const fieldCount = data.reduce((acc, row) => {
        const field = row.민원분야;
        acc[field] = (acc[field] || 0) + 1;
        return acc;
    }, {});

    // 가장 많이 나온 '민원분야'를 찾습니다.
    const sortedFields = Object.entries(fieldCount).sort(([, a], [, b]) => b - a);
    const topField = sortedFields.length > 0 ? sortedFields[0][0] : '찾는 분야 없음';

    res.json({ topField });
});

app.listen(port, () => {
    console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
});