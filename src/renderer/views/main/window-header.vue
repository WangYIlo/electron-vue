<template>
    <div class="window-header">
        <div class="header-left"></div>
        <div class="header-right">
            <el-icon size="20" @click="handleMinimize"><i-ep-minus/></el-icon>
            <el-icon size="20" @click="handleToggle"><i-ep-full-screen/></el-icon>
            <el-icon size="20" @click="handleClose"><i-ep-close /></el-icon>
        </div>
    </div>
</template>
<script lang="ts" setup>
const handleClose = () => {
    window.close()
}
const handleMinimize = () => {
    window.minimize()
}
const handleToggle = () => {
    window.toggle()
}
</script>
<style lang="scss" scoped>
.window-header {
    display: flex;
    justify-content: flex-end;
    height: 40px;
    border: 1px solid #dcdfe6;
    background-color: #F5F5F7;
    width: 100%;
    // -webkit-app-region: drag;
}
.header-right {
    display: flex;
    align-items: center;
    .el-icon {
        margin-right: 5px;
    }
}
</style>