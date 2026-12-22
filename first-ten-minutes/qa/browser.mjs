// Installed Chrome by default. CHROME_PATH picks another Chromium, for example in a container.
import {chromium} from 'playwright';
const path=process.env.CHROME_PATH;
export const launch=(args=[])=>chromium.launch(path?{executablePath:path,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',...args]}:{channel:'chrome',headless:true,chromiumSandbox:true,args});
