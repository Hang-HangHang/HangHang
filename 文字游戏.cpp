#include <iostream>
#include <string>
#include <vector>//vector
#include <algorithm>
#include <chrono>
#include <sstream>
using namespace std;//常用的命名空间，使用后可省略std::

// 核心数据（在该处将相关的数据进行定义）
bool start = false;               // 游戏是否开始(游戏刚开始应该是未启动所以用false)    bool是一种基本数据类型，专门用在表示逻辑值中，其中的取值只有两个true或false
bool game_over = false;                // 游戏是否结束(游戏刚开始应该是未结束所以用false)    bool是一种基本数据类型，专门用在表示逻辑值中，其中的取值只有两个true或false
string current_scene = "center";      // 当前场景（游戏开始将场景默认放在密室的中央，这样玩家开始的所处场景就是central密室中央）
vector<string> unlocked_scenes = { "center" };  // 已解锁场景（开始只有密室中央是解锁场景，其它场景需要玩家进行活动来进行解锁）
vector<string> inventory;              // 玩家背包--背包开始什么都没有(玩家背包进行定义，为后面添加物品在背包以及查询背包物品提前做好准备)       利用vector容器存放数据，几乎可存放任何数组类型数据，且长短不限较为便利
int password_tries = 0;                // 密码尝试次数(定义后游戏开始的时候尝试次数赋值为0)

chrono::steady_clock::time_point start_time;  // 游戏开始时间(chrono是处理时间的命名空间,steady_clock是一个稳定的时间，time point是一个具体的时间点) ::是作用域解析运算符(简单来说就是归属关系)  目的是声明一个start_time的变量
const string correct_password = "1024";// 正确密码（在数据前加上const使得该正确密码不可修改）
bool unlocked_scene(const string& scene) {
    return find(unlocked_scenes.begin(), unlocked_scenes.end(), scene) != unlocked_scenes.end();
}//利用bool来判断场景是否解锁
bool items(const string& item) {
    return find(inventory.begin(), inventory.end(), item) != inventory.end();
}
//利用bool来判断物品是否拥有
// 帮助(进行中)
void show_help() {
    cout << "=== 可用指令 ===" << endl;
    cout << "start-开始游戏" << endl;
    cout << "quit-退出游戏" << endl;
    cout << "go 方向名（向某个方向移动）例如：go right " << endl;
    cout << "get 道具名（拾取某个道具） 例如：get key" << endl;
    cout << "use 道具名（使用某个道具） 例如：use key" << endl;
    cout << "" << endl;
    cout << "inventory（查看背包内的物品）" << endl;
    
}//在设计帮助help界面时
// 场景描述
const string center = "center";//密室中央（定义函数时不能直接const string center，需要加入等号和初始值）
const string control = "control";//控制室（定义函数时不能直接const string control，需要加入等号和初始值）
const string escape = "escape";//定义函数时不能直接const string escape，需要加入等号和初始值
void describe_scene() {
    cout << "-----当前你所处的场景-----" << endl;
    if (current_scene == "center") 
    {
        cout << "你站起身，站在密室中央，四周漆黑一片。" << endl;
        cout << "你的内心此刻非常慌张，但你要想办法逃出这个密室" << endl;
        cout << "“哎（叹气）”平复了一下心情后，你开始认真观察密室四周的环境" << endl;
        cout << "左侧是一扇锁着的铁门，右侧是布满代码的显示屏(显示屏旁有一个U盘接口，不知道有什么用处...)。" << endl;
        cout << "“诶？”地上反光的东西是什么，隐隐约约好像一把钥匙。" << endl;
    }//对第一个场景密室中央进行设计，借用部分第一人称视角行为增添玩家的参与感
    else if (current_scene == "control") 
    {
        cout << "利用地上捡起的钥匙，你进入了代码控制室。" << endl;
        cout << "房间中央有一个大型控制台，桌上放置了一个U盘（可能跟在密室中央右侧的U盘接口有点联系，一会可以拿回去插上试试...）。" << endl;
        cout << "角落里太黑了但好像隐隐约约有一张纸条。" << endl;
    }//设计代码控制室场景，尽量给玩家些许提示，让玩家有思路往下推进游戏
    else if (current_scene == "escape") 
    {
        cout << "你来到了逃生通道。" << endl;
        cout << "前方是一道厚重的安全门，上面有一个按钮写着“escape”。（输入escape按下按钮试试!）" << endl;
    }//设置逃生通道场景
    cout << "---------------------" << endl;
}
    // 场景切换
void Handle_go(const string& direction) //需要定义一个处理前往方向也就是动作的函数(const只读，只负责判别玩家方向，不改变direction的数值) 可以不加 &，代码能正常运行，但加 & 效率更高。
{
    string determination_scene = current_scene;//初始化   使得目标地场景和现在玩家所在场景相同（初始场景在上面已初始化为密室中央）
    if (current_scene == "center") {
        if (direction == "left" && unlocked_scene("control")) {//字符串加引号后可让系统直接识别    unlocked_scene("control")查询状态
            determination_scene = "control";
        }
        else if (direction == "right") {     //字符串加引号后可让系统直接识别
            cout << "向右走去只有一个带显示屏的门，无法通行" << endl;
        }
        else {
            cout << "这个地方暂时还无法通过，试试找找有什么可以开启吧" << endl;
        }
    }
    else if (current_scene == "control") {
        if (direction == "back") {
            determination_scene = "center";
        }
        else {
            cout << "此路不通，回去密室中央看看右侧的显示屏吧。" << endl;
        }
    }
    else if (current_scene == "center") {
        if (direction == "right" && unlocked_scene("escape")) {
            determination_scene = "escape";
        }
    //前面有一个向右转无法通行的指令设定，但经过玩家操作可以将有显示屏的门打开，故在此设定一个解锁后的触发场景
    else if(direction == "left" && unlocked_scene("control")){
            determination_scene = "control";
    }
    else {
            cout << "此路不通，请寻找一下别的通道或路口哦！" << endl;
        }
  }
    current_scene = determination_scene;
    cout << "你向" << direction << "移动" << endl;
    describe_scene();//调用场景描述的函数，当现在所处的场景与目标地场景相同时，打印场景描述函数的内容
}
    //道具收集
void Handle_get(const string& item) {//定义一个处理拾取道具的函数
    if (current_scene == "center" && item == "生锈的钥匙") {
        if (items("生锈的钥匙")) {
            cout << "你已经有这个道具了。" << endl;
        }//不同场景有不同的道具可以捡
        else {
            inventory.push_back("生锈的钥匙");//push_back 是 vector 容器的一个成员函数，作用是在向量的末尾添加一个新元素
            cout << "你捡起了地上的生锈的钥匙。" << endl;
        }
    }
    else if (current_scene == "control") {
        if (item == "u盘") {
            if (items("u盘")) {
                cout << "你已经有这个道具了。" << endl;
            }
            else {
                inventory.push_back("u盘");//push_back 是 vector 容器的一个成员函数，作用是在向量的末尾添加一个新元素
                cout << "你从控制台旁边的接口拔下U盘。" << endl;
            }
        }
        else if (item == "纸条") {
            if (items("纸条")) {
                cout << "你已经有这个道具了。" << endl;
            }
            else {
                inventory.push_back("纸条");//push_back 是 vector 容器的一个成员函数，作用是在向量的末尾添加一个新元素
                cout << "你捡起了角落里的纸条。" << endl;
            }
        }
        else {
            cout << "这里没有这个道具可以拾取。" << endl;
        }
    }
    else {
        cout << "这里没有这个道具可以拾取。" << endl;
    }
}
//使用道具
    void Handle_use(const string& item) {
    if (item == "生锈的钥匙" && current_scene == "center") {
        if (items("生锈的钥匙")) {
            cout << "你用生锈的钥匙打开了左侧的铁门。" << endl;
            cout << "代码控制室现已解锁！你可以进入。" << endl;
            unlocked_scenes.push_back("control");
        }
        else {
            cout << "你没有这个道具。" << endl;
        }
    }
    else if (item == "u盘" && current_scene == "center") {
        if (items("u盘")) {
            cout << "你将U盘插入了接口。" << endl;
            cout << "请输入4位密码。" << endl;
            string password;
            cout << "请输入密码: ";
            if (password == correct_password) {
                cout << "密码正确！" << endl;
                cout << "逃生通道已解锁！" << endl;
                unlocked_scenes.push_back("escape");
            }
            else {
               ++ password_tries;//++运行方式更快
                if (password_tries >= 3) {
                    cout << "密码错误！这是第3次错误尝试。" << endl;                 
                    game_over = true;
                }
                else {
                    cout << "密码错误！你还有 " << (3 - password_tries) << " 次尝试机会。" << endl;//简单的计算方式
                }
            }
        }
        else {
            cout << "你没有这个道具。" << endl;
        }
    }
    else {
        cout << "好像没什么用。" << endl;
    }
}


// 查看物品（纸条查看）
void Handle_look(const string& item) {
    if ((item == "纸条") && items("纸条")) {
        cout << "纸条内容：1024" << endl;
    }
    else {
        cout << "这个道具好像无法查看..." << endl;
    }
}
    //定义一个查看物品函数
    //可以不加& ，代码能正常运行，但加& 效率更高    定义一个查看物品的函数
// 检查超时
bool check_timeout() {
    auto time = chrono::steady_clock::now();//chrono::steady_clock是一个稳定的时间 now后面不加括号就仅仅是赋值 加了括号就可以调用函数
    auto gametime = chrono::duration_cast<chrono::seconds>(time - start_time).count();//chrono::duration_cast<chrono::seconds>(...)将单位进行转换，转换为秒  .count()：将转换后的 “时间间隔” 以整数形式返回
    if (gametime > 600) {  //600秒
        cout << "600秒倒计时时间已到。" << endl;
        cout << "游戏失败！再接再厉!" << endl;
        return true;//输出上面文本内容
    }
    return false;//若没有超时则正常进行游戏
}

// 查看背包功能
void show_inventory() {   
    cout << "\n----- 你的背包 -----" << endl;
    if (inventory.empty()) {//vector容器里的判断容器是否为空
        cout << "背包是空的" << endl;
    }
    else {
        for (const auto& item : inventory) {    //可以不加& ，代码能正常运行，但加& 效率更高。
            cout << "- " << item << endl;
        }
    }
}


//处理指令模块!!!!!!!!!!!!!!!!!
void process_command(const string& input) {
    string cmd, arg;
    istringstream iss(input);
    iss >> cmd;
    transform(cmd.begin(), cmd.end(), cmd.begin(), ::tolower);
    if (iss >> arg) {
        transform(arg.begin(), arg.end(), arg.begin(), ::tolower);
    }
    if (cmd == "quit") {
        cout << "再见！" << endl;
        game_over = true;
    }
    else if (cmd == "help") {
        show_help();
    }
    else if (cmd == "start" && !start) {
        start = true;
        game_over = false;
        start_time = chrono::steady_clock::now();
        cout << "游戏开始！你被困在密室里，想办法逃出去吧！" << endl;
        describe_scene();
    }
    else if (start) {  // 只有游戏开始后才处理这些指令
        if (cmd == "go" && !arg.empty()) {
            Handle_go(arg);
        }
        else if (cmd == "get" && !arg.empty()) {
            Handle_get(arg);
        }
        else if (cmd == "use" && !arg.empty()) {
            Handle_use(arg);
        }
        else if (cmd == "look" && !arg.empty()) {
            Handle_look(arg);
        }
        else if (cmd == "inventory") {
            show_inventory();
        }
        else if (cmd == "escape" && current_scene == "escape") {
            cout << "获得虚空未来工作室面试资格！" << endl;
            cout << "游戏结束，感谢游玩！" << endl;
            game_over = true;
        }
        else {
            cout << "无效指令，请输入'help'查看可用操作。" << endl;
        }

        // 检查超时
        if (!game_over && check_timeout()) {
            game_over = true;
        }
    }
    else {
        // 游戏未开始时的无效指令
        cout << "无效指令，请输入 start/help/quit" << endl;
    }
}
int main() {
    // 欢迎界面
    cout << "===== 文字冒险・密室逃生 =====" << endl;
    cout << "欢迎来到虚空未来工作室密室！" << endl;
    cout << "你发现自己被困在一个陌生的房间里，" << endl;
    cout << "周围一片寂静，只有墙壁上闪烁的指示灯发出微弱的光芒。" << endl;
    cout << "你的任务是探索这个密室，解开谜题，找到逃生的路。" << endl;
    cout << "\n游戏提示：输入 start 开始游戏，help 查看帮助，quit 退出游戏" << endl;
    cout << "==============================" << endl;
    string input;
    while (!game_over) {
        cout << "\n请输入指令：";
        getline(cin, input);
    // 处理空输入
        if (input.empty()) {
            cout << "请输入有效指令！" << endl;
            continue;
        }

        process_command(input);
    }

    return 0;

    }


