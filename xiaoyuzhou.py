import requests
import time
import random
import sys
import json
import re

# ==========================================
# 🛠️ 超级配置区域 (自由度 MAX)
# ==========================================

# 1. 目标 ID (已填好)
EPISODE_ID = "663ac13e13426298925c9853"

# 2. 关键词 
# 留空 "" = 抓取所有评论
# 填 "美团" = 只抓取包含“美团”的评论
TARGET_KEYWORD = ""

# 3. 最大搜索条数 (控制抓取数量)
SEARCH_LIMIT = 15000 

# 4. 排序方式
# 'HOT': 按热度 (默认)
# 'NEW': 按最新
SORT_TYPE = 'HOT'

# 5. 最小点赞数筛选
# 填 0 = 不看点赞数
# 填 10 = 只有点赞 > 10 的评论才会被保存
FILTER_VOTE_MIN = 0

# 6. 结果是否保存到文件 (True/False)
SAVE_TO_FILE = True
FILE_NAME = "xyz_zhangchun_comments.txt"

# 7. Cookie (已填好你刚才提供的有效 Cookie)
USER_COOKIE = '_jid=18fce1cd79e041f5a0b789243c4d3215; _jt={"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiZjhSbGs1RDl5c25BeFMyU1UzOVRlUmNlalhcLzJxN0Y4VFh3akFXTVBKTE5jK1VFZnc1c295R3p3WmJcL1hKcVwvVlVaaGtWb2JBUTBqZms5UllrVURpMXRjUitYTXA4OXVjeFVZYlV6aEJhVjRKelB3N1JPSzFpeWJRZlJVMFR6dlE5UzYzKzUzaFh3UjFsTjJ1NlNRMExUN1pmRFY2UmFETzBwSmlRaVV3aThJcGt5U2U0d2YzWlgzelpPMDluUVprZjBnU3ZFQVNGMFVYTjJDZXFITG5qV0RFSDdidDdXd0dwMFBxOGR3UTlUeDNWdXVuRHhtZEd6VEdCYWpIcFN5ZlVtXC9tV3c5azBxVzBQcU9FZCtGdWpXRHZOU3BYQk55WWxGV2ZGYUVCcm1FakNvK0lLXC85RGFNVmE2bE9xZTdGdWc0dGFINEs4WlJTV0psanhZY0dGbXpLTjlmXC91Rm02YStOSGdoejV4bThjPSIsInYiOjMsIml2Ijoia1ByUFc3QzMxUHFJVDBSdG9zZlwvZ1E9PSIsImlhdCI6MTc2NjE0MDk4OC4xODJ9.eOnb2bSEdpuDscCA1RpWMmTl2i4pZ5L8qt9vLrSNA4Y","refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiSXBEYWxxRTNPQVFsdWgyclU5S3VSek0wZkxCdG92aUdRRlg2ZjhsaGVDZjZGaUNhcmRCMmRBejA3OUllckpCQ3NmT1ArczJ4TjZnQlg5eUV5QWNHYURUdGdyUHVvMEVRZERrY2dJSFhrSjFyQyt4aTRiOHlsU3J5V3ZmYVEzdHlQQUJMdVFSNHlnVHltWE5vWk5CakJlcHY4VllKcmxJYlY5N05vb21vVGkxckFDNTVKdDJsMnNSU1RpM2o1TjU1IiwidiI6MywiaXYiOiIzemdPZ3Exd0UrbFM5TmdlY3VxbmRnPT0iLCJpYXQiOjE3NjYxNDA5ODguMTgyfQ.RlBBPfdDWMq1aMkssN-9xfmVADHulJpz_a4sBDZkzk4"}; XIAOYUZHOU-USER-INFO=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYyZjI3Yjk3ZWRjZTY3MTA0YWZjZTAzMyIsImlhdCI6MTc2NjE0MDk4OH0.RWkIui2vRJ280UHq8Wy4Sa4v9InYnT7rNde8kF2Nzow'

# ==========================================

def get_headers():
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Origin': 'https://www.xiaoyuzhoufm.com',
        'Referer': f'https://www.xiaoyuzhoufm.com/episode/{EPISODE_ID}',
        'Content-Type': 'application/json',
        'Cookie': USER_COOKIE,
    }
    # 自动提取 Token (防 401 错误)
    try:
        if 'accessToken' in USER_COOKIE:
            match = re.search(r'"accessToken":"(.*?)"', USER_COOKIE)
            if match:
                headers['x-jike-access-token'] = match.group(1)
    except:
        pass
    return headers

def scrape_xiaoyuzhou_comments(episode_id, keyword, max_limit):
    # 使用修复后的 API 接口
    api_url = "https://api.xiaoyuzhoufm.com/v1/comment/list-primary"
    
    found_count = 0
    total_scanned = 0
    results_buffer = [] # 用于文件保存
    load_more_key = None 
    
    print(f"--- 🚀 开始检索小宇宙评论 ---")
    print(f"ID: {episode_id} | 关键词: {keyword if keyword else '无 (抓取所有)'}")
    print(f"限制: 最大{max_limit}条 | 排序: {SORT_TYPE} | 最小赞: {FILTER_VOTE_MIN}")
    print("-" * 50)

    while total_scanned < max_limit:
        
        # 构造请求体
        payload = {
            "owner": {
                "type": "EPISODE",
                "id": episode_id
            },
            "limit": 20,
            "order": SORT_TYPE
        }
        if load_more_key:
            payload["loadMoreKey"] = load_more_key

        try:
            print(f"正在请求 API (已扫描 {total_scanned})...", end="", flush=True)
            
            response = requests.post(api_url, headers=get_headers(), json=payload, timeout=10)
            
            if response.status_code != 200:
                print(f"\n[错误] 请求失败: {response.status_code}")
                break

            data = response.json()
            
            # 兼容数据解析 (处理 list-primary 返回结构)
            comments_list = []
            if 'data' in data:
                inner_data = data['data']
                if isinstance(inner_data, dict) and 'data' in inner_data:
                    comments_list = inner_data['data']
                    load_more_key = inner_data.get('loadMoreKey')
                elif isinstance(inner_data, list):
                    comments_list = inner_data
                    load_more_key = None # 这种结构通常代表最后一页
            
            if not comments_list:
                print(" 本页无数据 (可能到底了)。")
                break

            print(f" 获取到 {len(comments_list)} 条")

            for item in comments_list:
                try:
                    total_scanned += 1
                    
                    # 提取字段
                    content = item.get("text", "")
                    votes = item.get("likesCount", 0)
                    reply_count = item.get("replyCount", 0)
                    user_info = item.get("user", {})
                    user_name = user_info.get("nickname", "匿名用户")
                    
                    # === 🔍 筛选逻辑 ===
                    
                    # A. 关键词筛选
                    if keyword and keyword not in content:
                        continue
                        
                    # B. 点赞数筛选
                    if votes < FILTER_VOTE_MIN:
                        continue

                    # === ✅ 匹配成功 ===
                    found_count += 1
                    
                    # 格式化输出
                    output_str = f"【#{found_count}】{user_name} (👍{votes} | 💬{reply_count})\n内容: {content}\n" + "-"*30 + "\n"
                    
                    print(output_str.strip())
                    results_buffer.append(output_str)
                    
                    if found_count >= max_limit:
                        break
                        
                except Exception:
                    continue
            
            # 判断翻页条件
            if not load_more_key or total_scanned >= max_limit:
                break
            
            # 随机休眠防封
            time.sleep(random.uniform(1.0, 2.5))

        except Exception as e:
            print(f"\n[异常] {e}")
            break

    # === 💾 保存文件模块 ===
    if SAVE_TO_FILE and results_buffer:
        try:
            with open(FILE_NAME, "w", encoding="utf-8") as f:
                f.write(f"Source: Xiaoyuzhou | ID: {episode_id}\n")
                f.write(f"Keyword: {keyword}\n")
                f.write(f"Time: {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
                f.write("=" * 30 + "\n\n")
                f.writelines(results_buffer)
            print(f"\n✅ 结果已保存到文件: {FILE_NAME}")
        except Exception as e:
            print(f"\n❌ 保存文件失败: {e}")

    print("\n" + "=" * 30)
    print(f"搜索结束。共扫描 {total_scanned} 条，找到 {found_count} 条符合条件的评论。")

if __name__ == "__main__":
    scrape_xiaoyuzhou_comments(EPISODE_ID, TARGET_KEYWORD, SEARCH_LIMIT)