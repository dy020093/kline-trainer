# K线训练

线上地址：https://dy020093.github.io/kline-trainer/

本地学习页：单根蜡烛图、多根组合、双盲练习、近十年A股练习库、多市场真实案例库、周K长期走势练习，以及1分钟、3分钟、5分钟、1小时K线上的日本蜡烛图形态练习。

```bash
npm install
npm run download
npm run cases
npm run intraday
npm run dev
```

`npm run download` 会把当前上市A股的近十年前复权日K存到本地。`npm run cases` 会从A股、港股、美股、日股、韩股、台股、德股、法股和全球指数的真实日K里扫描形态案例。`npm run intraday` 会下载部分活跃A股的1分钟、5分钟和1小时K线，并由1分钟合成3分钟K线，再扫描日本蜡烛图形态。浏览器打开终端里给出的地址。形态说明、练习库和案例库只用于训练，不构成投资建议。

## 发布 GitHub Pages

本地 `public/data` 中的练习数据会一起打包。运行以下命令即可构建并更新 `gh-pages` 分支：

```bash
npm run deploy
```
