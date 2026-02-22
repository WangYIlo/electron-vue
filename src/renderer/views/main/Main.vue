<!-- App.vue -->
<template>
    <window-header></window-header>
    <div style="padding: 20px; font-family: sans-serif;">
      <h2>Upload Type 测试</h2>
      <button @click="test1">1. 发送 JSON</button>
      <button @click="test2">2. 发送虚拟 FormData</button>
      <button @click="sendCompressed">3. 发送 Gzip JSON</button>
      <button @click="triggerFileSelect">4. 上传真实文件</button>
      <el-switch v-model="trayOn" @change="handleTray"/>
      <!-- 隐藏的文件选择器 -->
      <input
        type="file"
        ref="fileInput"
        style="display: none"
        @change="onFileSelected"
      />
  
      <pre v-if="response">{{ response }}</pre>
    </div>
  </template>
  
  <script setup>
  import { onMounted, ref } from 'vue';
  import windowHeader from './window-header.vue'
  import axios from 'axios';

  const trayOn = ref(true)
  const response = ref('');

  onMounted(async ()=>{
    const res = await axios.get('/client/tray');
    trayOn.value = res.data
  })

  const  handleTray = async (value) => {
      const res = await axios.post('/client/tray', {
        trayOn: value
      });
      console.log(await axios.get('/client/tray'))
  }
  window.ipcHelper.invokeAction("test",'test1');
  // --- Test 1: JSON ---
  const test1 = async () => {
    try {
      const res = await axios.post('/client/post', { data: 1 });
      response.value = JSON.stringify(res.data, null, 2);
    } catch (err) {
      response.value = `Error (test1):  $ {err.message}`;
    }
  };
  
  // --- Test 2: 虚拟 FormData (blobUUID) ---
  const test2 = async () => {
    const fd = new FormData();
    fd.append('name', 'ven-upload');
    fd.append(
      'file',
      new File([new Blob(['hello ven file'])], 'test.txt', {
        type: 'text/plain',
      })
    );
  
    try {
      const res = await fetch('/client/upload', {
        method: 'POST',
        body: fd,
      });
      const result = await res.json();
      response.value = JSON.stringify(result, null, 2);
    } catch (err) {
      response.value = `Error (test2):  $ {err.message}`;
    }
  };
  
  // --- Test 3: Gzip 压缩 JSON ---
  async function gzip(str) {
    const blob = new Blob([str], { type: 'text/plain' });
    const buffer = await blob.arrayBuffer();
    return compressWithCompressionStream(buffer);
  }
  
  async function compressWithCompressionStream(buffer) {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    writer.write(buffer);
    writer.close();
    const chunks = [];
    const reader = cs.readable.getReader();
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
    }
    const result = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result;
  }
  
  const sendCompressed = async () => {
    try {
      const jsonData = JSON.stringify({
        message: 'Hello, this is compressed!',
        timestamp: Date.now(),
      });
      const compressedData = await gzip(jsonData);
  
      const res = await fetch('/client/compressed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
        },
        body: compressedData,
      });
  
      const result = await res.json();
      response.value = JSON.stringify(result, null, 2);
    } catch (err) {
      response.value = `Error (test3):  $ {err.message}`;
    }
  };
  
  // --- Test 4: 真实文件上传 (会触发 uploadData.type === 'file') ---
  const fileInput = ref(null);
  
  const triggerFileSelect = () => {
    fileInput.value?.click();
  };
  
  const onFileSelected = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
  
    const fd = new FormData();
    fd.append('file', file); // ← 关键：来自 input[type=file] 的真实文件
  
    try {
      const res = await fetch('/client/upload', {
        method: 'POST',
        body: fd,
      });
      const result = await res.json();
      response.value = JSON.stringify(result, null, 2);
    } catch (err) {
      response.value = `Error (test4):  $ {err.message}`;
    }
  
    // 重置 input，允许重复选择同一文件
    event.target.value = '';
  };
  </script>