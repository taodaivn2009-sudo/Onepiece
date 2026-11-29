import { PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

export interface ProjectFile {
  path: string;
  language: 'xml' | 'yaml' | 'java' | 'json' | 'markdown';
  category: 'build' | 'config' | 'java' | 'resourcepack';
  description: string;
  content: string;
}

export function generateCoreFiles(config: PluginConfig): ProjectFile[] {
  const fruitCmdYaml = PLAYABLE_FRUITS.map((f) => {
    const p = f.playable!;
    return `    ${p.fruitId}: ${config.fruitCmds[p.fruitId] ?? p.defaultFruitCmd}`;
  }).join('\n');

  const skillCmdYaml = PLAYABLE_FRUITS.flatMap((f) =>
    f.playable!.skills.map(
      (sk) => `    ${sk.id}: ${config.skillCmds[sk.id] ?? sk.defaultCmd}`
    )
  ).join('\n');

  const workflowResolveBlock = config.autoResolvePaper263
    ? `      - name: Resolve latest PaperMC 26.3 API version
        id: paper_ver
        shell: bash
        run: |
          if [ -n "\${{ github.event.inputs.paper_api_version }}" ]; then
            echo "version=\${{ github.event.inputs.paper_api_version }}" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          META_URL="https://repo.papermc.io/repository/maven-public/io/papermc/paper/paper-api/maven-metadata.xml"
          META_XML=$(curl -fsSL "$META_URL" || true)
          LATEST_26_3=$(echo "$META_XML" | grep -oE '<version>26\\.3\\.build\\.[0-9]+-stable</version>' | sed -E 's#</?version>##g' | tail -n 1 || true)
          if [ -z "$LATEST_26_3" ]; then
            LATEST_26_3=$(echo "$META_XML" | grep -oE '<version>26\\.3[^<]*-stable</version>' | sed -E 's#</?version>##g' | tail -n 1 || true)
          fi
          if [ -n "$LATEST_26_3" ]; then
            echo "Resolved Paper 26.3 stable version: $LATEST_26_3"
            echo "version=$LATEST_26_3" >> "$GITHUB_OUTPUT"
          else
            echo "Using pinned fallback version: ${config.paperApiVersion}"
            echo "version=${config.paperApiVersion}" >> "$GITHUB_OUTPUT"
          fi`
    : `      - name: Select configured PaperMC 26.3 API version
        id: paper_ver
        shell: bash
        run: |
          VER="\${{ github.event.inputs.paper_api_version }}"
          if [ -z "$VER" ]; then
            VER="${config.paperApiVersion}"
          fi
          echo "version=$VER" >> "$GITHUB_OUTPUT"`;

  return [
    {
      path: '.github/workflows/build.yml',
      language: 'yaml',
      category: 'build',
      description: 'GitHub Actions cài JDK 25, biên dịch Maven, lưu artifact paper-plugin-jar và tự động phát hành thẳng file .jar lên GitHub Releases.',
      content: `name: Build & Release ${config.pluginName} (PaperMC 26.3)

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch:
    inputs:
      paper_api_version:
        description: 'Ghi đè phiên bản paper-api (để trống để tự dò bản 26.3 mới nhất)'
        required: false
        default: ''

permissions:
  contents: write

jobs:
  build-and-release:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup JDK 25 (PaperMC 26.3 requirement)
        uses: actions/setup-java@v5
        with:
          distribution: 'temurin'
          java-version: '25'
          cache: 'maven'

      - name: Verify Java environment
        shell: bash
        run: |
          java -version
          echo "JAVA_HOME=\${JAVA_HOME:-<unset>}"
          VER_RAW=$(java -version 2>&1 | awk -F '"' '/version/ {print $2; exit}')
          if [ -z "$VER_RAW" ]; then
            echo "::error::Could not detect active Java version."
            exit 1
          fi
          MAJOR=$(echo "$VER_RAW" | cut -d'.' -f1)
          if ! [[ "$MAJOR" =~ ^[0-9]+$ ]] || [ "$MAJOR" -lt 25 ]; then
            echo "::error::PaperMC 26.3 requires Java 25 or newer, but detected Java $VER_RAW."
            exit 1
          fi
          echo "Verified Java major version: $MAJOR ($VER_RAW)"

${workflowResolveBlock}

      - name: Package Resource Packs & Embed Auto-Load Metadata into JAR
        id: build_packs
        shell: bash
        run: |
          PACK_DIR="\${RUNNER_TEMP}/onepiece-packs"
          rm -rf "$PACK_DIR"
          mkdir -p "$PACK_DIR" src/main/resources/bundled-packs

          JAVA_PACK_NAME="onepiece-java-26.3-pack.zip"
          JAVA_PACK_PATH="\${PACK_DIR}/\${JAVA_PACK_NAME}"
          PE_PACK_NAME="onepiece-pe-bedrock-pack.mcpack"
          PE_PACK_PATH="\${PACK_DIR}/\${PE_PACK_NAME}"
          GEYSER_MAP_PATH="\${PACK_DIR}/onepiece_mappings.json"

          if [ -f "packs/\${JAVA_PACK_NAME}" ] && [ -f "src/main/resources/bundled-packs/\${PE_PACK_NAME}" ]; then
            cp "packs/\${JAVA_PACK_NAME}" "$JAVA_PACK_PATH"
            cp "src/main/resources/bundled-packs/\${PE_PACK_NAME}" "$PE_PACK_PATH"
            cp "src/main/resources/bundled-packs/onepiece_mappings.json" "$GEYSER_MAP_PATH"
          else
            (cd resourcepack/java && zip -rq "$JAVA_PACK_PATH" .)
            (cd resourcepack/bedrock && zip -rq "$PE_PACK_PATH" .)
            cp resourcepack/geyser/custom_mappings/onepiece_mappings.json "$GEYSER_MAP_PATH"
            cp "$PE_PACK_PATH" "src/main/resources/bundled-packs/\${PE_PACK_NAME}"
            cp "$GEYSER_MAP_PATH" "src/main/resources/bundled-packs/onepiece_mappings.json"
          fi

          JAVA_PACK_SHA1=$(sha1sum "$JAVA_PACK_PATH" | awk '{print $1}')
          PE_PACK_SHA1=$(sha1sum "$PE_PACK_PATH" | awk '{print $1}')
          GEYSER_MAP_SHA1=$(sha1sum "$GEYSER_MAP_PATH" | awk '{print $1}')

          JAVA_FIXED_URL="https://github.com/\${GITHUB_REPOSITORY}/releases/latest/download/\${JAVA_PACK_NAME}"
          cat > src/main/resources/bundled-packs/pack-meta.properties <<EOF
          java.pack.url=\${JAVA_FIXED_URL}
          java.pack.sha1=\${JAVA_PACK_SHA1}
          bedrock.pack.sha1=\${PE_PACK_SHA1}
          geyser.mapping.sha1=\${GEYSER_MAP_SHA1}
          EOF

          echo "java_pack_path=$JAVA_PACK_PATH" >> "$GITHUB_OUTPUT"
          echo "java_pack_name=$JAVA_PACK_NAME" >> "$GITHUB_OUTPUT"
          echo "java_pack_sha1=$JAVA_PACK_SHA1" >> "$GITHUB_OUTPUT"
          echo "pe_pack_path=$PE_PACK_PATH" >> "$GITHUB_OUTPUT"
          echo "pe_pack_name=$PE_PACK_NAME" >> "$GITHUB_OUTPUT"
          echo "geyser_map_path=$GEYSER_MAP_PATH" >> "$GITHUB_OUTPUT"

      - name: Build Paper plugin JAR with Maven
        run: mvn -B clean package -Dpaper.api.version="\${{ steps.paper_ver.outputs.version }}"

      - name: Verify built plugin JAR
        id: verify_jar
        shell: bash
        run: |
          if [ ! -d "target" ]; then
            echo "::error::target/ directory does not exist after Maven build."
            exit 1
          fi

          mapfile -t VALID_JARS < <(find target -maxdepth 1 -type f -name '*.jar' \\
            ! -name 'original-*.jar' \\
            ! -name '*-sources.jar' \\
            ! -name '*-javadoc.jar' \\
            ! -name '*-dev.jar' \\
            ! -name '*-plain.jar' | sort)

          echo "Discovered JAR files in target/:"
          printf '  %s\\n' "\${VALID_JARS[@]}"

          if [ "\${#VALID_JARS[@]}" -eq 0 ]; then
            echo "::error::No valid compiled plugin .jar found in target/."
            exit 1
          fi
          if [ "\${#VALID_JARS[@]}" -gt 1 ]; then
            echo "::error::Multiple valid JARs found in target/; unable to pick unambiguously."
            exit 1
          fi

          JAR_PATH="\${VALID_JARS[0]}"
          if [ ! -f "$JAR_PATH" ] || [ ! -s "$JAR_PATH" ] || [[ "$JAR_PATH" != *.jar ]]; then
            echo "::error::Verified JAR '$JAR_PATH' is missing, empty, or not a .jar file."
            exit 1
          fi

          echo "Verified plugin JAR: $JAR_PATH"
          echo "jar_path=$JAR_PATH" >> "$GITHUB_OUTPUT"

      - name: Upload Paper plugin JAR artifact
        uses: actions/upload-artifact@v4
        with:
          name: paper-plugin-jar
          path: \${{ steps.verify_jar.outputs.jar_path }}
          if-no-files-found: error
          retention-days: 30

      - name: Prepare JAR and Resource Pack release assets
        id: prepare_asset
        shell: bash
        run: |
          SRC_JAR="\${{ steps.verify_jar.outputs.jar_path }}"
          REPO_NAME="\${GITHUB_REPOSITORY#*/}"
          SAFE_REPO=$(echo "$REPO_NAME" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9._-]+/-/g; s/^-+//; s/-+$//')
          if [ -z "$SAFE_REPO" ]; then
            SAFE_REPO="paper-plugin"
          fi

          TMP_DIR=$(mktemp -d)
          ASSET_NAME="\${SAFE_REPO}-build-\${GITHUB_RUN_NUMBER}.jar"
          ASSET_PATH="\${TMP_DIR}/\${ASSET_NAME}"
          cp "$SRC_JAR" "$ASSET_PATH"

          JAVA_PACK_PATH="\${{ steps.build_packs.outputs.java_pack_path }}"
          JAVA_PACK_NAME="\${{ steps.build_packs.outputs.java_pack_name }}"
          PE_PACK_PATH="\${{ steps.build_packs.outputs.pe_pack_path }}"
          PE_PACK_NAME="\${{ steps.build_packs.outputs.pe_pack_name }}"
          GEYSER_MAP_PATH="\${{ steps.build_packs.outputs.geyser_map_path }}"

          for f in "$ASSET_PATH" "$JAVA_PACK_PATH" "$PE_PACK_PATH" "$GEYSER_MAP_PATH"; do
            if [ ! -f "$f" ] || [ ! -s "$f" ]; then
              echo "::error::Failed to prepare release asset '$f'."
              exit 1
            fi
          done

          echo "asset_path=$ASSET_PATH" >> "$GITHUB_OUTPUT"
          echo "asset_name=$ASSET_NAME" >> "$GITHUB_OUTPUT"
          echo "java_pack_path=$JAVA_PACK_PATH" >> "$GITHUB_OUTPUT"
          echo "java_pack_name=$JAVA_PACK_NAME" >> "$GITHUB_OUTPUT"
          echo "pe_pack_path=$PE_PACK_PATH" >> "$GITHUB_OUTPUT"
          echo "pe_pack_name=$PE_PACK_NAME" >> "$GITHUB_OUTPUT"
          echo "geyser_map_path=$GEYSER_MAP_PATH" >> "$GITHUB_OUTPUT"

      - name: Upload Resource Packs artifact
        uses: actions/upload-artifact@v4
        with:
          name: onepiece-resource-packs
          path: |
            \${{ steps.prepare_asset.outputs.java_pack_path }}
            \${{ steps.prepare_asset.outputs.pe_pack_path }}
            \${{ steps.prepare_asset.outputs.geyser_map_path }}
          if-no-files-found: error
          retention-days: 30

      - name: Publish JAR and Resource Packs to GitHub Releases
        id: publish_release
        continue-on-error: true
        env:
          GH_TOKEN: \${{ github.token }}
        shell: bash
        run: |
          gh --version
          ASSET_PATH="\${{ steps.prepare_asset.outputs.asset_path }}"
          ASSET_NAME="\${{ steps.prepare_asset.outputs.asset_name }}"
          JAVA_PACK_PATH="\${{ steps.prepare_asset.outputs.java_pack_path }}"
          JAVA_PACK_NAME="\${{ steps.prepare_asset.outputs.java_pack_name }}"
          JAVA_PACK_SHA1="\${{ steps.build_packs.outputs.java_pack_sha1 }}"
          PE_PACK_PATH="\${{ steps.prepare_asset.outputs.pe_pack_path }}"
          PE_PACK_NAME="\${{ steps.prepare_asset.outputs.pe_pack_name }}"
          GEYSER_MAP_PATH="\${{ steps.prepare_asset.outputs.geyser_map_path }}"

          TAG="paper-jar-build-\${GITHUB_RUN_NUMBER}-\${GITHUB_RUN_ATTEMPT}"
          TITLE="Plugin & Resource Packs Build #\${GITHUB_RUN_NUMBER}"
          NOTES=$(cat <<EOF
          Automatically built PaperMC 26.3 plugin JAR + Auto-Load Java & Bedrock PE 16x16 Resource Packs (162 Pixel Art items).

          - **Plugin JAR (Zero-Setup PC & PE):** \`\${ASSET_NAME}\` -> \`plugins/\`
          - **Java Edition Pack (PC 26.3):** \`\${JAVA_PACK_NAME}\` (SHA-1: \`\${JAVA_PACK_SHA1}\`)
          - **Bedrock / PE Pack (Geyser Auto-Sync):** \`\${PE_PACK_NAME}\`
          - **Geyser v2 Mapping:** \`onepiece_mappings.json\`
          EOF
          )

          gh release create "$TAG" "$ASSET_PATH" "$JAVA_PACK_PATH" "$PE_PACK_PATH" "$GEYSER_MAP_PATH" \\
            --target "\${GITHUB_SHA}" \\
            --title "$TITLE" \\
            --notes "$NOTES" \\
            --latest

          echo "release_tag=$TAG" >> "$GITHUB_OUTPUT"
          echo "release_title=$TITLE" >> "$GITHUB_OUTPUT"

      - name: Report JAR download result
        if: always()
        env:
          GH_TOKEN: \${{ github.token }}
        shell: bash
        run: |
          ASSET_NAME="\${{ steps.prepare_asset.outputs.asset_name }}"
          JAVA_PACK_NAME="\${{ steps.prepare_asset.outputs.java_pack_name }}"
          PE_PACK_NAME="\${{ steps.prepare_asset.outputs.pe_pack_name }}"
          if [ "\${{ steps.publish_release.outcome }}" = "success" ]; then
            TAG="\${{ steps.publish_release.outputs.release_tag }}"
            TITLE="\${{ steps.publish_release.outputs.release_title }}"
            RELEASE_URL=$(gh release view "$TAG" --json url --jq '.url')
            {
              echo "### PaperMC 26.3 Plugin & Resource Packs Published"
              echo "- **Release:** [\${TITLE}](\${RELEASE_URL})"
              echo "- **Plugin JAR:** \`\${ASSET_NAME}\`"
              echo "- **Java Pack (.zip):** \`\${JAVA_PACK_NAME}\`"
              echo "- **PE Bedrock Pack (.mcpack):** \`\${PE_PACK_NAME}\`"
              echo "- **Geyser Mapping:** \`onepiece_mappings.json\`"
            } >> "$GITHUB_STEP_SUMMARY"
          else
            echo "::warning::GitHub Release publishing failed, but JAR and Resource Pack artifacts remain available."
            {
              echo "### Build Succeeded (Release Publishing Failed)"
              echo "- **Backup Artifacts:** \`paper-plugin-jar\` & \`onepiece-resource-packs\` trong Actions Artifacts."
            } >> "$GITHUB_STEP_SUMMARY"
          fi
`,
    },
    {
      path: 'pom.xml',
      language: 'xml',
      category: 'build',
      description: 'Cấu hình Maven chuẩn PaperMC 26.3 và Java 25, không cần Maven Wrapper.',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.onepiece</groupId>
    <artifactId>${config.pluginName}</artifactId>
    <version>${config.pluginVersion}</version>
    <packaging>jar</packaging>

    <name>${config.pluginName}</name>
    <description>Plugin One Piece (32 Trái Ác Quỷ, Haki &amp; Bách Khoa PDF) cho PaperMC 26.3 + Geyser/Floodgate</description>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <java.version>25</java.version>
        <paper.api.version>${config.paperApiVersion}</paper.api.version>
    </properties>

    <repositories>
        <repository>
            <id>papermc</id>
            <url>https://repo.papermc.io/repository/maven-public/</url>
        </repository>
    </repositories>

    <dependencies>
        <dependency>
            <groupId>io.papermc.paper</groupId>
            <artifactId>paper-api</artifactId>
            <version>\${paper.api.version}</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.xerial</groupId>
            <artifactId>sqlite-jdbc</artifactId>
            <version>3.47.2.0</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>

    <build>
        <finalName>\${project.artifactId}-\${project.version}</finalName>
        <resources>
            <resource>
                <directory>src/main/resources</directory>
                <filtering>true</filtering>
                <excludes>
                    <exclude>bundled-packs/**</exclude>
                </excludes>
            </resource>
            <resource>
                <directory>src/main/resources</directory>
                <filtering>false</filtering>
                <includes>
                    <include>bundled-packs/**</include>
                </includes>
            </resource>
        </resources>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.14.1</version>
                <configuration>
                    <release>\${java.version}</release>
                    <encoding>UTF-8</encoding>
                </configuration>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-jar-plugin</artifactId>
                <version>3.4.2</version>
            </plugin>
        </plugins>
    </build>
</project>
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      category: 'build',
      description: 'Giới thiệu plugin, lối chơi 4 giai đoạn, danh sách đầy đủ lệnh Mem & Admin và hướng dẫn cài đặt Resource Pack Java/PE.',
      content: `# ${config.pluginName} — Plugin One Piece RPG (PaperMC 26.3 · Cross-Play PC & PE)

Plugin Minecraft sinh tồn nhập vai chủ đề **One Piece** xây dựng cho **PaperMC 26.3 (Java 25)**, tối ưu hoàn toàn cho máy chủ đa nền tảng **PC (Java Edition) & PE (Bedrock qua Geyser/Floodgate)**.

## 1. Giới thiệu tính năng nổi bật

- **32 Trái Ác Quỷ kích hoạt & 123 Chiêu thức VFX 3D:** Đầy đủ 3 hệ **Logia**, **Zoan (Thường / Cổ Đại / Thần Thoại)** và **Paramecia**, mỗi trái sở hữu từ **3 đến 5 chiêu thức** kèm hiệu ứng hạt, âm thanh và nội tại riêng biệt.
- **Sách Bách Khoa 126 Trái Ác Quỷ:** Giao diện Chest GUI trực quan giúp tra cứu toàn bộ 126 Trái Ác Quỷ theo hệ và xem rõ 32 trái đang hoạt động trên máy chủ.
- **Điều khiển thống nhất PC & PE + Chống mất/dupe đồ:**
  - Dùng vật phẩm chiêu thức (Chuột phải trên PC / Chạm giữ trên PE), đồng bộ bằng \`PersistentDataContainer\` (PDC) và \`CustomModelData\`.
  - Chặn vứt item chiêu ra đất, chặn cất vào rương/Shulker/khung tranh.
  - **Chết không mất đồ:** Giữ nguyên Trái Ác Quỷ, Haki và tự động cấp lại đầy đủ vật phẩm khi hồi sinh.
  - **Nhược điểm nước sâu:** Người ăn Trái Ác Quỷ khi chạm nước sâu hơn 1 block sẽ bị làm chậm, yếu, khóa toàn bộ kỹ năng và bị kéo chìm.
- **Lưu trữ SQLite bất đồng bộ:** Tự động lưu hồ sơ RPG, chỉ số, Thông Thạo, Haki và Tiền Truy Nã không gây tụt TPS.
- **Công trình thế giới, Tàu ngoài khơi & Hệ thống Vũ Khí One Piece:** Tự sinh cân bằng **Nhà Gỗ Cướp Biển, Làng Bỏ Hoang, Tháp Canh Hải Quân** trên đất liền và **Chiến Thuyền Hải Tặc, Chiến Hạm Hải Quân** ngoài đại dương; Cướp Biển dùng **Dao Hải Tặc** & một số cầm **Súng Hỏa Mai**, Hải Quân cầm **Súng Trường Hải Quân**; rương kho báu chứa lương thực, nguyên liệu, Trái Ác Quỷ, **Tinh Chất Đá Biển** cùng tỷ lệ cực hiếm loot được **Súng & Đạn Chì** (hỗ trợ bắn Đạn Phủ Haki Vũ Trang xuyên Logia!).
- **Hệ Thống 10 Chủng Tộc (GrandLine Race System) & Ngoại Hình 3D (PC & PE):** Chọn miễn phí 1 lần bằng \`/race\` (**Nhân Tộc, Người Cá, Tộc Thú Mink, Nguyệt Nhân Lunarian, Người Trời Skypiean, Tộc Ba Mắt, Người Khổng Lồ, Buccaneer, Tộc Quỷ Oni, Tộc Dài**), tiến hóa 4 bậc (I→IV), Thông Thạo Tộc Lv.1–6, 5 Nhiệm Vụ Chính + Daily + Boss + Thức Tỉnh + Nhiệm Vụ Bí Mật, và Vé Đổi Chủng Tộc (giữ nguyên tiến độ tộc cũ). Đồng thời hiển thị thật ngoại hình 3D bằng kích thước \`Attribute.SCALE\` & tạo hình hạt cho toàn bộ 10 Zoan, 3 loại Haki, Logia và 10 Chủng Tộc!
- **Trọn bộ Resource Pack 16×16 Pixel Art (173 vật phẩm):** Có sẵn bản **Java (\`.zip\`)**, **Bedrock/PE (\`.mcpack\`)** và file ánh xạ **Geyser v2 (\`onepiece_mappings.json\`)** được đóng gói tự động trên GitHub Releases.

---

## 2. Lối chơi RPG 4 Giai Đoạn

1. **Giai đoạn 1 — Khởi đầu:**
   - Lần đầu vào server tự động quay ngẫu nhiên 1 Trái Ác Quỷ (**70% Thường · 25% Hiếm · 5% Huyền Thoại**).
   - Bắt đầu ở Cấp Thông Thạo 0 và **mở khóa sẵn 2 Chiêu Cơ Bản (Chiêu 1 & Chiêu 2)** với thời gian hồi ngắn (2–5 giây); các chiêu chưa mở khóa được **ẩn hoàn toàn để trống ô đồ** và tự động xuất hiện khi đủ cấp.
2. **Giai đoạn 2 — Rèn luyện, Bảng Thuộc Tính (\`/stats\`) & Haki tự mở khóa:**
   - **Nhóm A — Thuộc Tính Thể Lực (Vĩnh viễn, giữ nguyên khi tẩy trái):** Giết quái/Boss để tăng **Cấp Nhân Vật** và nhận **Điểm Tiềm Năng** cộng vào **Thể Chất (Vitality)**, **Thể Lực (Stamina)**, **Cận Chiến (Melee)**.
   - **Haki tự thức tỉnh qua chiến đấu:** **Haki Vũ Trang** mở khi gây đủ sát thương cận chiến hoặc hạ đủ quái (đánh xuyên Logia, tăng công/thủ); **Haki Quan Sát** mở khi hứng chịu đủ sát thương (né đòn tự động + Radar khoảng cách trên ActionBar, không dùng \`Glowing\`).
   - **Nhóm B — Trái Ác Quỷ (Xóa sạch khi tẩy trái):** Chỉ tăng **Cấp Thông Thạo** khi kết liễu quái bằng chiêu Trái (giảm 90% điểm từ lồng Spawner chống máy farm AFK). Mở khóa sẵn **Chiêu 1 & Chiêu 2 (Lv.0 — Hồi nhanh)**, sau đó **cứ lên 1 cấp mở 1 chiêu đặc biệt mới**: **Chiêu 3 Đặc Biệt (Lv.1 — Kỹ năng nguyên tố/hệ)**, **Chiêu 4 Siêu Kỹ Năng (Lv.2 — Xuyên giáp & Hút sinh lực)**, **Chiêu 5 Tuyệt Kỹ Thức Tỉnh (Lv.3 — Chấn động diện rộng & Giáp Thức Tỉnh)**; mỗi cấp tăng **+8% sát thương** (tối đa +160%) và **giảm 5% hồi chiêu** (tối đa -50%).
3. **Giai đoạn 3 — Săn Trái Mới & Tẩy Trái Bằng Tinh Chất Đá Biển:**
   - **Nguồn Trái Ác Quỷ vật lý:** Rơi từ rương độ khó cao (**End City, Bastion, Ancient City, Trial Chambers** — không có ở rương làng), **Rương Sự Kiện (Supply Drop)** tự thả mỗi 2.5 giờ kèm thông báo tọa độ toàn server, và **Boss (Wither, Warden, Elder Guardian)**.
   - **An toàn cho PE:** Không thể ăn 2 trái cùng lúc (hệ thống hủy hành động và báo lỗi thay vì giết người chơi khi bấm nhầm).
   - **Tinh Chất Đá Biển:** Rơi từ Elder Guardian / Drowned hoặc mua tại \`/shop\`. Khi dùng sẽ mở **GUI xác nhận 2 bước** xóa sạch Trái + Thông Thạo nhưng **giữ nguyên toàn bộ Cấp Nhân Vật, Thể Chất/Thể Lực/Cận Chiến, Tiền Truy Nã và Haki**.
4. **Giai đoạn 4 — Endgame:**
   - **Haki Bá Vương:** Chỉ thức tỉnh được bằng **Cuộn Thức Tỉnh Haki Bá Vương** rơi từ Boss tối thượng hoặc Rương Sự Kiện.
   - **Hệ thống Tiền Truy Nã (\`/bounty top\`):** Tăng Berry khi hạ Boss hoặc chiến thắng PvP, xếp hạng Top 10 Hải Tặc toàn server.

---

## 3. Danh sách lệnh trong Plugin

### A. Lệnh dành cho Người chơi (Mem — quyền mặc định \`onepiece.use\`)

| Lệnh | Bí danh (Alias) | Chức năng |
| :--- | :--- | :--- |
| \`/stats\` | \`/skill\`, \`/stat\`, \`/thuoctinh\` | Mở Bảng Kỹ Năng & Thuộc Tính 27 ô (cộng điểm Thể Chất/Thể Lực/Cận Chiến, xem tiến độ Haki và Thông Thạo Trái). |
| \`/myprofile\` | \`/profile\`, \`/opprofile\`, \`/hoso\` | Xem hồ sơ chi tiết của bản thân (Cấp, Tiền Truy Nã, 3 chỉ số, Trái Ác Quỷ, Thông Thạo, Stamina, Haki). |
| \`/skills\` | \`/chieu\`, \`/opskills\` | Xem danh sách chiêu thức của trái hiện tại, trạng thái mở/khóa theo Thông Thạo, hồi chiêu thực tế và Stamina tiêu hao. |
| \`/syncitems\` | \`/opitems\`, \`/getitems\` | Đồng bộ và cấp lại toàn bộ Item Chiêu, Item Haki đã mở khóa và Sách Bách Khoa vào túi đồ (hồi lệnh 5 giây). |
| \`/codex\` | \`/bachkhoa\`, \`/opbook\` | Mở nhanh Sách Bách Khoa tra cứu 126 Trái Ác Quỷ theo hệ. |
| \`/pack\` | \`/resourcepack\`, \`/oppack\`, \`/taigoi\` | Kích hoạt tải lại gói tài nguyên 16×16 ngay trong game (PC) hoặc kiểm tra trạng thái tự nạp Geyser (PE). |
| \`/board\` | \`/hud\`, \`/sidebar\` | Bật/tắt bảng chỉ số & đếm ngược hồi chiêu chiêu thức ở cạnh phải màn hình (tối ưu cho PC & PE). |
| \`/shop\` | \`/cuahang\`, \`/opshop\` | Mở Cửa Hàng Sinh Tồn 27 ô đổi Kim Cương lấy **Tinh Chất Đá Biển**. |
| \`/bounty [player]\` | \`/truyna\`, \`/topbounty\` | Xem mức Tiền Truy Nã (Berry) của bản thân hoặc người chơi đang online. |
| \`/bounty top\` | \`/truyna top\`, \`/topbounty top\` | Xem Bảng Xếp Hạng **Top 10 Hải Tặc** có Tiền Truy Nã cao nhất server. |
| \`/haki <armament\\|observation\\|conqueror>\` | — | Bật/tắt nhanh Haki Vũ Trang, Haki Quan Sát hoặc bùng phát Haki Bá Vương (khi đã mở khóa). |
| \`/fruit info\` | — | Xem tóm tắt Trái Ác Quỷ hiện tại, nội tại, chiêu thức và cấp Haki. |
| \`/fruit book\` | — | Mở Sách Bách Khoa 126 Trái Ác Quỷ. |
| \`/race [info\\|quests\\|evolve\\|mode\\|boss\\|reroll]\` | \`/toc\`, \`/chungtoc\` | Mở bảng chọn Chủng Tộc miễn phí 1 lần, quản lý tiến hóa 4 bậc, nhiệm vụ tộc, đổi chế độ và gọi Boss tộc. |
| \`/fruit list\` | — | Liệt kê danh sách 32 \`fruit_id\` đang kích hoạt trên server. |

> **Chế độ Sáng tạo (Creative):** Người chơi ở chế độ Creative (hoặc có quyền Admin) dùng được thêm \`/fruit remover\` (nhận Đá Hải Lâu Tẩy Trái Creative) và \`/fruit clear\` (tự xóa Trái Ác Quỷ của mình).

---

### B. Lệnh dành cho Admin (quyền \`onepiece.admin\`, mặc định OP)

#### 1. Hệ thống quản trị trung tâm \`/opadmin\` *(bí danh: \`/opa\`, \`/onepieceadmin\`)*

| Lệnh | Chức năng |
| :--- | :--- |
| \`/opadmin help\` | Hiển thị danh sách hướng dẫn lệnh quản trị. |
| \`/opadmin inspect <player>\` | Soi toàn bộ hồ sơ RPG (Cấp, Điểm dư, VIT/STA/MEL, Trái, Thông Thạo, Bounty, Stamina, Haki) của người chơi. |
| \`/opadmin givefruit <player> <fruit_id>\` | Gán trực tiếp Trái Ác Quỷ cho người chơi. |
| \`/opadmin givefruititem <player> <fruit_id>\` | Trao **Trái Ác Quỷ dạng vật phẩm** vào túi đồ (có thể cất rương, giao dịch, chuột phải để ăn). |
| \`/opadmin randomfruit <player>\` | Quay ngẫu nhiên lại Trái Ác Quỷ mới theo tỷ lệ Thường/Hiếm/Huyền Thoại cho người chơi. |
| \`/opadmin clearfruit <player>\` | Xóa Trái Ác Quỷ & Thông Thạo Trái của người chơi (giữ nguyên Cấp, Thể Lực, Bounty và Haki). |
| \`/opadmin giveessence <player>\` | Trao vật phẩm **Tinh Chất Đá Biển** (tẩy trái sinh tồn). |
| \`/opadmin givescroll <player>\` | Trao **Cuộn Thức Tỉnh Haki Bá Vương**. |
| \`/opadmin giveremover <player>\` | Cấp vật phẩm **Đá Hải Lâu Tẩy Trái (Creative)** vào túi đồ. |
| \`/opadmin supplydrop\` | Thả ngay **Rương Sự Kiện (Supply Drop)** tại thế giới hiện tại kèm thông báo tọa độ toàn server. |
| \`/opadmin setmastery <player> <0-200>\` | Đặt Cấp Thông Thạo Trái Ác Quỷ và tự mở khóa các chiêu tương ứng. |
| \`/opadmin addpoints <player> <số_điểm>\` | Cộng Điểm Tiềm Năng cho người chơi để tăng chỉ số trong \`/stats\`. |
| \`/opadmin setbounty <player> <berry>\` | Đặt mức Tiền Truy Nã (Berry) cho người chơi. |
| \`/opadmin sethaki <player> <armament\\|observation\\|conqueror\\|all> <1-10>\` | Tự động mở khóa và đặt cấp Haki (từ 1 đến 10). |
| \`/opadmin setstamina <player> <current> [max]\` | Chỉnh Stamina hiện tại và Stamina tối đa (20–10000). |
| \`/opadmin heal <player>\` | Hồi đầy Stamina, hồi đầy lượt né Haki Quan Sát và xóa toàn bộ hồi chiêu. |
| \`/opadmin resetcd <player>\` | Xóa sạch thời gian hồi chiêu hiện tại của người chơi. |
| \`/opadmin sync <player\\|all>\` | Đồng bộ lại vật phẩm plugin cho 1 người chơi hoặc toàn bộ người chơi đang online. |
| \`/opadmin resetplayer <player>\` | Reset toàn bộ hồ sơ RPG One Piece của người chơi về trạng thái ban đầu. |
| \`/opadmin stats\` | Xem thống kê server (tổng số trái kích hoạt, người chơi online phân bổ theo hệ Logia/Zoan/Paramecia). |
| \`/opadmin structure <spawn <loại>\\|list\\|toggle>\` | Triệu hồi ngay Nhà Cướp Biển, Làng Bỏ Hoang, Tháp Canh Hải Quân, Tàu Hải Tặc hoặc Chiến Hạm Hải Quân, xem thống kê hoặc bật/tắt tự sinh. |
| \`/opadmin giveweapon <player> <dagger\\|pistol\\|musket\\|bullet> [số_lượng]\` | Trao Dao Hải Tặc, Súng Lục Hỏa Mai, Súng Trường Hải Quân hoặc Đạn Chì cho người chơi. |
| \`/opadmin pack <status\\|syncgeyser\\|push <player\\|all>>\` | Xem trạng thái tự nạp Resource Pack PC/PE, ép đồng bộ gói PE sang Geyser hoặc gửi lại pack cho PC online. |
| \`/opadmin race <set\\|reset\\|setevo\\|setmastery\\|giveticket\\|givemat\\|spawnboss>\` | Quản trị toàn bộ Chủng Tộc: gán tộc, reset quyền chọn tộc, chỉnh bậc tiến hóa/Thông Thạo, cấp Vé Đổi Tộc, cấp nguyên liệu tộc & triệu hồi Boss tộc. |
| \`/opadmin reload\` | Tải lại \`config.yml\`, metadata Resource Pack và khởi động lại lịch thả Rương Sự Kiện. |

#### 2. Lệnh Admin mở rộng trên \`/fruit\` & \`/myprofile\`

| Lệnh | Quyền yêu cầu | Chức năng |
| :--- | :--- | :--- |
| \`/fruit give <player> <fruit_id>\` | \`onepiece.admin\` | Gán trực tiếp Trái Ác Quỷ cho người chơi. |
| \`/fruit random <player>\` | \`onepiece.admin\` | Quay ngẫu nhiên lại Trái Ác Quỷ cho người chơi. |
| \`/fruit clear <player>\` | \`onepiece.admin\` | Xóa Trái Ác Quỷ của người chơi khác. |
| \`/fruit reload\` | \`onepiece.admin\` | Tải lại file cấu hình \`config.yml\`. |
| \`/myprofile <player>\` | \`onepiece.profile.others\` hoặc \`onepiece.admin\` | Xem hồ sơ chi tiết của người chơi khác. |

---

## 4. Phân quyền (Permissions)

- \`onepiece.use\` *(mặc định: tất cả người chơi)*: Sử dụng toàn bộ nhóm lệnh Mem (\`/stats\`, \`/bounty\`, \`/shop\`, \`/pack\`, \`/myprofile\`, \`/skills\`, \`/syncitems\`, \`/codex\`, \`/fruit\`, \`/haki\`).
- \`onepiece.profile.others\` *(mặc định: OP)*: Cho phép xem hồ sơ của người chơi khác bằng \`/myprofile <player>\`.
- \`onepiece.admin\` *(mặc định: OP)*: Toàn quyền quản trị hệ thống \`/opadmin\` và các lệnh Admin mở rộng.

---

## 5. Cài đặt siêu gọn (Tự động nạp Resource Pack cho PC & PE)

Người chơi **PC và PE KHÔNG cần tải hay cài thủ công bất kỳ gói tài nguyên nào** — chỉ cần vào server là tự động nạp đủ 162 hình ảnh 16×16:

1. Tải duy nhất file **Plugin JAR (\`*-build-*.jar\`)** từ mục **GitHub Releases** và thả vào thư mục \`plugins/\` của máy chủ **PaperMC 26.3 (Java 25)**.
2. **Với PC (Java Edition):** Plugin đã nhúng sẵn đường dẫn cố định và mã \`SHA-1\` từ bản phát hành mới nhất, tự động gửi gói tài nguyên chồng lên (không ghi đè pack cũ của server) khi người chơi vào game.
3. **Với PE (Bedrock / Geyser):** Khi server khởi động, plugin tự động giải nén sẵn \`onepiece-pe-bedrock-pack.mcpack\` vào \`plugins/Geyser-Spigot/packs/\` và \`onepiece_mappings.json\` vào \`plugins/Geyser-Spigot/custom_mappings/\`. Chỉ cần bật \`enable-custom-content: true\` trong \`plugins/Geyser-Spigot/config.yml\` và khởi động lại 1 lần là Geyser tự đẩy pack xuống điện thoại mỗi khi người chơi PE vào server.
`,
    },
    {
      path: 'src/main/resources/plugin.yml',
      language: 'yaml',
      category: 'config',
      description: 'Khai báo plugin PaperMC 26.3, lệnh người chơi (/stats, /bounty, /shop, /myprofile...), lệnh admin và thư viện SQLite.',
      content: `name: ${config.pluginName}
version: '\${project.version}'
main: com.onepiece.fruits.OnePiecePlugin
api-version: '26.3'
loadbefore: [Geyser-Spigot, Geyser-Paper]
authors: [GrandLineForge]
description: Plugin One Piece RPG 4 Giai Đoạn (32 Trái Ác Quỷ, 123 Chiêu VFX 3D, Thuộc Tính, Haki, Supply Drop & Bounty) cho PaperMC 26.3 + Geyser/Floodgate.
libraries:
  - org.xerial:sqlite-jdbc:3.47.2.0

commands:
  stats:
    description: Mở Bảng Kỹ Năng & Thuộc Tính 27 ô (Thể Lực & Thông Thạo Trái Ác Quỷ)
    aliases: [skill, stat, thuoctinh]
    usage: /stats
    permission: onepiece.use
  bounty:
    description: Xem Tiền Truy Nã của bản thân hoặc Bảng Xếp Hạng Top 10 Hải Tặc
    aliases: [truyna, topbounty]
    usage: /bounty [top|player]
    permission: onepiece.use
  shop:
    description: Mở Cửa Hàng Sinh Tồn mua Tinh Chất Đá Biển
    aliases: [cuahang, opshop]
    usage: /shop
    permission: onepiece.use
  fruit:
    description: Quản lý Trái Ác Quỷ, Đá Hải Lâu Creative và Sách Tra Cứu Bách Khoa
    usage: /fruit <info|book|list|give|random|clear|remover|reload>
    permission: onepiece.use
  haki:
    description: Bật/tắt và kích hoạt nhanh Haki
    usage: /haki <armament|observation|conqueror>
    permission: onepiece.use
  myprofile:
    description: Xem hồ sơ Trái Ác Quỷ, Cấp độ, Thuộc tính, Bounty và Haki
    aliases: [profile, opprofile, hoso]
    usage: /myprofile [player]
    permission: onepiece.use
  skills:
    description: Xem danh sách chiêu thức và mốc Thông Thạo của Trái Ác Quỷ hiện tại
    aliases: [chieu, opskills]
    usage: /skills
    permission: onepiece.use
  syncitems:
    description: Đồng bộ và cấp lại toàn bộ Item Chiêu, Haki đã mở & Sách lên túi đồ
    aliases: [opitems, getitems]
    usage: /syncitems
    permission: onepiece.use
  codex:
    description: Mở nhanh Sách Bách Khoa 126 Trái Ác Quỷ
    aliases: [bachkhoa, opbook]
    usage: /codex
    permission: onepiece.use
  pack:
    description: Tải lại gói tài nguyên 16x16 của plugin (PC) hoặc kiểm tra trạng thái tự nạp Geyser (PE)
    aliases: [resourcepack, oppack, taigoi]
    usage: /pack
    permission: onepiece.use
  board:
    description: Bật hoặc tắt bảng chỉ số & đếm ngược hồi chiêu ở cạnh phải màn hình
    aliases: [hud, sidebar]
    usage: /board
    permission: onepiece.use
  race:
    description: Hệ Thống 10 Chủng Tộc One Piece (chọn miễn phí 1 lần, tiến hóa 4 bậc, nhiệm vụ, Boss & đổi tộc)
    aliases: [toc, chungtoc]
    usage: /race [info|quests|evolve|mode|boss|reroll]
    permission: onepiece.use
  opadmin:
    description: Hệ thống lệnh quản trị OnePieceFruits (Chủng Tộc, Trái, Công trình, Vũ khí, Pack, Supply Drop, Thông Thạo, Haki, Bounty, Stats)
    aliases: [opa, onepieceadmin]
    usage: /opadmin <help|inspect|race|givefruit|randomfruit|clearfruit|givefruititem|giveessence|givescroll|giveweapon|structure|supplydrop|setmastery|addpoints|setbounty|sethaki|setstamina|heal|resetcd|sync|giveremover|resetplayer|stats|pack|reload>
    permission: onepiece.admin

permissions:
  onepiece.use:
    description: Cho phép người chơi sử dụng lệnh cơ bản (/stats, /bounty, /shop, /pack, /myprofile, /skills, /syncitems, /codex, /fruit, /haki)
    default: true
  onepiece.profile.others:
    description: Cho phép xem hồ sơ của người chơi khác bằng /myprofile <player>
    default: op
  onepiece.admin:
    description: Cho phép Admin sử dụng toàn bộ hệ thống /opadmin
    default: op
`,
    },
    {
      path: 'src/main/resources/config.yml',
      language: 'yaml',
      category: 'config',
      description: 'Cấu hình toàn diện 4 giai đoạn RPG: Tỷ lệ trái 70/25/5, Thông Thạo, Haki mở khóa, Supply Drop, Boss/Chest Loot, Bounty, Shop và CustomModelData.',
      content: `# =============================================================
# ${config.pluginName} - PaperMC 26.3 Configuration
# Hỗ trợ Cross-Play Java Edition & Bedrock Edition (Geyser/Floodgate)
# =============================================================

general:
  chat-prefix: "${config.chatPrefix}"
  give-encyclopedia-book-on-join: ${config.giveEncyclopediaBookOnJoin}
  give-haki-toggle-items-on-join: ${config.giveHakiToggleItemsOnJoin}
  give-creative-remover-in-creative: ${config.giveCreativeRemoverInCreative}
  # Bật true nếu bạn đã cài Java 26.3 Resource Pack có định nghĩa assets/onepiece/items/*
  use-item-model-component: ${config.useItemModelComponent}

# Tự động nạp gói tài nguyên cho cả PC (Java) & PE (Bedrock/Geyser) không cần người chơi tự cài
resource-pack:
  enabled: true
  # false: Vẫn cho PC vào chơi nếu bấm từ chối (gõ /pack để tải lại). true: Bắt buộc tải pack mới cho vào chơi.
  required: false
  join-delay-ticks: 20
  # Để trống để tự dùng link cố định + SHA-1 mới nhất từ GitHub Releases đã nhúng sẵn trong file .jar
  java-url: ""
  java-sha1: ""
  prompt-message: "Tải gói tài nguyên OnePieceFruits (162 hình ảnh Trái Ác Quỷ, Chiêu & Haki 16x16)?"
  kick-message: "Server yêu cầu bật gói tài nguyên OnePieceFruits! Hãy bật 'Server Resource Packs: Enabled' rồi vào lại."
  # Tự động giải nén gói PE (.mcpack) và mapping vào plugins/Geyser-Spigot khi server khởi động
  auto-sync-geyser: true

# Bảng chỉ số & đếm ngược hồi chiêu ở cạnh phải màn hình (Sidebar Scoreboard cho PC & PE)
sidebar:
  enabled: true

starter-rarity-weights:
  common: 70
  rare: 25
  legendary: 5

water-weakness:
  enabled: true
  min-depth-blocks: 2
  sink-velocity: ${config.waterSinkStrength}

stamina:
  max: ${config.maxStamina}
  regen-per-second: ${config.staminaRegenPerSec}

progression:
  points-per-level: 3
  max-stat-level: 50
  # Giảm 90% điểm Thông Thạo (còn 10%) từ quái sinh ra bởi lồng Spawner để chống farm AFK
  spawner-mastery-multiplier: 0.10
  # Mốc Cấp Thông Thạo mở khóa Chiêu 1..5 (Mặc định mở sẵn 2 chiêu cơ bản hồi nhanh, cứ lên 1 lv mở 1 chiêu đặc biệt mới)
  skill-unlock-mastery:
    - 0
    - 0
    - 1
    - 2
    - 3

haki-unlock:
  # Mở khóa Haki Vũ Trang khi đạt 1 trong 2 mốc: gây đủ sát thương cận chiến HOẶC hạ đủ quái
  armament-melee-damage: 500.0
  armament-mob-kills: 30
  # Mở khóa Haki Quan Sát khi hứng chịu & sống sót qua tổng sát thương
  observation-damage-taken: 300.0

haki:
  armament:
    drain-per-second: ${config.armamentDrainPerSec}
    damage-multiplier: ${config.armamentDamageMultiplier}
    damage-reduction: ${config.armamentDamageReduction}
  observation:
    max-dodges: ${config.observationMaxDodges}
    dodge-recharge-seconds: 12
    radar-range: ${config.observationRadarRange}
  conqueror:
    cooldown-seconds: ${config.conquerorCooldownSec}
    radius: ${config.conquerorRadius}
    stamina-cost: ${config.conquerorStaminaCost}

world-loot:
  # Tỷ lệ xuất hiện Trái Ác Quỷ vật lý trong rương End City, Bastion, Ancient City, Trial Chambers
  structure-chest-fruit-chance: 0.08
  # Rương Sự Kiện (Supply Drop) thả tự động mỗi 150 phút (2.5 giờ) tại Overworld
  supply-drop:
    enabled: true
    world: "world"
    interval-minutes: 150
    radius-blocks: 1200
    conqueror-scroll-chance: 0.35
    seaprism-essence-chance: 0.50
  # Tỷ lệ rơi từ Boss & Quái biển
  boss-drops:
    wither-fruit-chance: 0.35
    wither-conqueror-chance: 0.25
    warden-fruit-chance: 0.35
    warden-conqueror-chance: 0.30
    elder-guardian-fruit-chance: 0.25
    elder-guardian-conqueror-chance: 0.15
    elder-guardian-seaprism-chance: 0.45
    drowned-seaprism-chance: 0.03

bounty:
  wither-reward: 50000000
  warden-reward: 75000000
  elder-guardian-reward: 30000000
  pvp-base-reward: 10000000

shop:
  seaprism-essence-diamond-cost: 16
  race-reroll-ticket-diamond-cost: 32

# =============================================================
# Hệ thống 10 Chủng Tộc (GrandLine Race System) & Ngoại Hình 3D
# =============================================================
races:
  # Hiển thị hiệu ứng biến hình 3D cho Zoan, Haki (Vũ Trang/Quan Sát/Bá Vương), Logia & 10 Chủng Tộc (PC & PE)
  visual-aura-enabled: true
  # Cho phép người chơi dùng Beli (Bounty) để đổi chủng tộc sau khi đã chọn 1 lần miễn phí
  allow-beli-reroll: true
  reroll-beli-cost: 25000000
  boss-cooldown-seconds: 180

# =============================================================
# Hệ thống Công trình Thế giới (Đất liền & Tàu Ngoài Khơi)
# =============================================================
structures:
  enabled: true
  min-spawn-distance: 160
  # Khoảng cách lưới phân vùng (tính theo chunk): cân bằng, dễ gặp và không gây lag
  land-region-chunks: 14
  ocean-region-chunks: 12
  land-spawn-chance: 0.55
  ocean-spawn-chance: 0.58
  loot:
    house-fruit-chance: 0.10
    village-fruit-chance: 0.16
    outpost-fruit-chance: 0.15
    pirate-ship-fruit-chance: 0.30
    marine-ship-fruit-chance: 0.24
    house-seaprism-chance: 0.12
    village-seaprism-chance: 0.22
    outpost-seaprism-chance: 0.28
    pirate-ship-seaprism-chance: 0.30
    marine-ship-seaprism-chance: 0.42

# =============================================================
# Hệ thống Vũ Khí Hải Tặc & Hải Quân (Dao, Súng Hỏa Mai, Súng Trường & Đạn Cực Hiếm)
# =============================================================
weapons:
  npc-guns-enabled: true
  pistol:
    damage: 8.0
    cooldown-seconds: 1.4
    range: 30.0
  musket:
    damage: 11.5
    cooldown-seconds: 2.2
    range: 44.0
  loot:
    # Tỷ lệ rơi CỰC HIẾM từ NPC cầm súng
    npc-pirate-dagger-chance: 0.14
    npc-gunner-pistol-chance: 0.02
    npc-captain-pistol-chance: 0.055
    npc-marine-musket-chance: 0.02
    npc-officer-musket-chance: 0.035
    npc-marine-captain-musket-chance: 0.06
    npc-bullet-chance: 0.08
    npc-captain-bullet-chance: 0.15
    # Tỷ lệ xuất hiện CỰC HIẾM trong rương công trình
    chest-house-gun-chance: 0.008
    chest-village-gun-chance: 0.018
    chest-outpost-gun-chance: 0.022
    chest-pirate-ship-gun-chance: 0.035
    chest-marine-ship-gun-chance: 0.042
    chest-house-bullet-chance: 0.03
    chest-village-bullet-chance: 0.06
    chest-outpost-bullet-chance: 0.08
    chest-pirate-ship-bullet-chance: 0.10
    chest-marine-ship-bullet-chance: 0.12

# =============================================================
# Bảng ánh xạ CustomModelData cho Java (.zip) & Geyser (.mcpack)
# =============================================================
custom-model-data:
  haki:
    armament: ${config.hakiCmds.armament}
    observation: ${config.hakiCmds.observation}
    conqueror: ${config.hakiCmds.conqueror}
    encyclopedia_book: ${config.hakiCmds.book}
    fruit_remover: ${config.hakiCmds.fruitRemover}
    seaprism_essence: ${config.hakiCmds.seaprismEssence}
    conqueror_scroll: ${config.hakiCmds.conquerorScroll}
  weapons:
    pirate_dagger: ${config.weaponCmds?.pirateDagger ?? 3201}
    flintlock_pistol: ${config.weaponCmds?.flintlockPistol ?? 3202}
    marine_musket: ${config.weaponCmds?.marineMusket ?? 3203}
    lead_bullet: ${config.weaponCmds?.leadBullet ?? 3204}
  races:
    race_skill_1: ${config.raceCmds?.raceSkill1 ?? 3301}
    race_skill_2: ${config.raceCmds?.raceSkill2 ?? 3302}
    race_skill_3: ${config.raceCmds?.raceSkill3 ?? 3303}
    race_awakening: ${config.raceCmds?.raceAwakening ?? 3304}
    race_reroll_ticket: ${config.raceCmds?.raceRerollTicket ?? 3305}
    race_material: ${config.raceCmds?.raceMaterial ?? 3306}
    race_flame_toggle: ${config.raceCmds?.raceFlameToggle ?? 3307}
  fruits:
${fruitCmdYaml}
  skills:
${skillCmdYaml}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/OnePiecePlugin.java',
      language: 'java',
      category: 'java',
      description: 'Lớp chính khởi chạy plugin, SQLite, 32 Trái Ác Quỷ, Hệ thống Tiến Trình RPG, GUI 27 ô, Rương Sự Kiện, World Loot & Bounty.',
      content: `package com.onepiece.fruits;

import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.command.AdminCommand;
import com.onepiece.fruits.command.BountyCommand;
import com.onepiece.fruits.command.FruitCommand;
import com.onepiece.fruits.command.HakiCommand;
import com.onepiece.fruits.command.PackCommand;
import com.onepiece.fruits.command.PlayerCommand;
import com.onepiece.fruits.command.BoardCommand;
import com.onepiece.fruits.command.RaceCommand;
import com.onepiece.fruits.command.ShopCommand;
import com.onepiece.fruits.command.StatsCommand;
import com.onepiece.fruits.gui.RaceGUI;
import com.onepiece.fruits.gui.SeaPrismConfirmGUI;
import com.onepiece.fruits.gui.ShopGUI;
import com.onepiece.fruits.gui.StatsGUI;
import com.onepiece.fruits.listener.CombatListener;
import com.onepiece.fruits.listener.ItemProtectionListener;
import com.onepiece.fruits.listener.PlayerLifecycleListener;
import com.onepiece.fruits.listener.SkillInteractListener;
import com.onepiece.fruits.listener.WorldLootListener;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.manager.ResourcePackManager;
import com.onepiece.fruits.manager.ScoreboardManager;
import com.onepiece.fruits.manager.StructureManager;
import com.onepiece.fruits.manager.SupplyDropManager;
import com.onepiece.fruits.manager.VisualAuraManager;
import com.onepiece.fruits.manager.WeaponManager;
import com.onepiece.fruits.storage.SQLiteStorage;
import com.onepiece.fruits.task.PassiveTickTask;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.PluginCommand;
import org.bukkit.entity.Player;
import org.bukkit.plugin.PluginManager;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitTask;

import java.io.File;

public final class OnePiecePlugin extends JavaPlugin {

    private SQLiteStorage storage;
    private ItemFactory itemFactory;
    private FruitManager fruitManager;
    private HakiManager hakiManager;
    private ProgressionManager progressionManager;
    private SupplyDropManager supplyDropManager;
    private ResourcePackManager resourcePackManager;
    private ScoreboardManager scoreboardManager;
    private WeaponManager weaponManager;
    private StructureManager structureManager;
    private VisualAuraManager visualAuraManager;
    private RaceManager raceManager;
    private EncyclopediaGUI encyclopediaGUI;
    private StatsGUI statsGUI;
    private SeaPrismConfirmGUI seaPrismConfirmGUI;
    private ShopGUI shopGUI;
    private RaceGUI raceGUI;
    private BukkitTask passiveTask;
    private BukkitTask autosaveTask;

    @Override
    public void onEnable() {
        saveDefaultConfig();

        File dbFile = new File(getDataFolder(), "onepiece.db");
        this.storage = new SQLiteStorage(this, dbFile);
        this.storage.initialize();

        this.itemFactory = new ItemFactory(this);
        this.fruitManager = new FruitManager(this, storage, itemFactory);
        this.hakiManager = new HakiManager(this, fruitManager);
        this.progressionManager = new ProgressionManager(this, fruitManager, hakiManager);
        this.supplyDropManager = new SupplyDropManager(this, fruitManager, itemFactory);
        this.resourcePackManager = new ResourcePackManager(this);
        this.scoreboardManager = new ScoreboardManager(this, fruitManager);
        this.weaponManager = new WeaponManager(this, fruitManager, hakiManager, itemFactory);
        this.structureManager = new StructureManager(this, fruitManager, itemFactory);
        this.visualAuraManager = new VisualAuraManager(this, fruitManager);
        this.raceManager = new RaceManager(this, storage, fruitManager, itemFactory);
        this.encyclopediaGUI = new EncyclopediaGUI(this, fruitManager);
        this.statsGUI = new StatsGUI(this, fruitManager, progressionManager);
        this.seaPrismConfirmGUI = new SeaPrismConfirmGUI(this, fruitManager, itemFactory);
        this.shopGUI = new ShopGUI(this, itemFactory);
        this.raceGUI = new RaceGUI(this, fruitManager, raceManager);

        // Tự động đồng bộ gói PE (.mcpack) & Geyser mapping nếu server có cài Geyser
        this.resourcePackManager.syncGeyserPacks();

        registerListeners();
        registerCommands();

        // Tác vụ chạy mỗi 10 tick (0.5 giây): kiểm tra nước, Haki, Stamina, hồi máu Thể Chất, Zoan & Chủng Tộc
        this.passiveTask = new PassiveTickTask(this, fruitManager, hakiManager)
                .runTaskTimer(this, 20L, 10L);

        // Tự động lưu dữ liệu người chơi xuống SQLite bất đồng bộ mỗi 3 phút
        this.autosaveTask = Bukkit.getScheduler().runTaskTimer(this, () ->
                fruitManager.saveAllOnlineProfilesAsync(), 20L * 180L, 20L * 180L);

        // Khởi chạy lịch thả Rương Sự Kiện, hàng đợi dựng Công Trình, AI bắn súng & Hiệu ứng biến hình 3D
        this.supplyDropManager.startScheduler();
        this.structureManager.startBuildQueue();
        this.weaponManager.startNpcGunnerAi();
        this.visualAuraManager.start();

        // Nạp lại dữ liệu cho người chơi đang online (hỗ trợ reload an toàn)
        for (Player player : Bukkit.getOnlinePlayers()) {
            fruitManager.loadProfileForOnlinePlayer(player);
        }

        getLogger().info("OnePieceFruits (Paper 26.3 RPG) enabled with "
                + fruitManager.getRegisteredFruitCount() + " playable Devil Fruits & 10 Races!");
    }

    @Override
    public void onDisable() {
        if (passiveTask != null) {
            passiveTask.cancel();
        }
        if (autosaveTask != null) {
            autosaveTask.cancel();
        }
        if (visualAuraManager != null) {
            visualAuraManager.stop();
        }
        if (supplyDropManager != null) {
            supplyDropManager.stopScheduler();
        }
        if (weaponManager != null) {
            weaponManager.stopNpcGunnerAi();
        }
        if (structureManager != null) {
            structureManager.stopBuildQueue();
        }
        if (hakiManager != null) {
            hakiManager.cleanupAllBossBars();
        }
        if (scoreboardManager != null) {
            scoreboardManager.cleanupAll();
        }
        if (raceManager != null) {
            raceManager.saveAllOnlineProgressBlocking();
        }
        if (fruitManager != null) {
            fruitManager.saveAllOnlineProfilesBlocking();
        }
        if (storage != null) {
            storage.shutdown();
        }
        getLogger().info("OnePieceFruits disabled cleanly.");
    }

    private void registerListeners() {
        PluginManager pm = getServer().getPluginManager();
        pm.registerEvents(new PlayerLifecycleListener(this, fruitManager, hakiManager, itemFactory), this);
        pm.registerEvents(new ItemProtectionListener(itemFactory), this);
        pm.registerEvents(new SkillInteractListener(this, fruitManager, hakiManager, itemFactory, encyclopediaGUI, seaPrismConfirmGUI, progressionManager), this);
        pm.registerEvents(new CombatListener(this, fruitManager, hakiManager, progressionManager), this);
        pm.registerEvents(new WorldLootListener(this, fruitManager, itemFactory, progressionManager), this);
        pm.registerEvents(structureManager, this);
        pm.registerEvents(resourcePackManager, this);
        pm.registerEvents(encyclopediaGUI, this);
        pm.registerEvents(statsGUI, this);
        pm.registerEvents(seaPrismConfirmGUI, this);
        pm.registerEvents(shopGUI, this);
        pm.registerEvents(raceGUI, this);
    }

    private void registerCommands() {
        PluginCommand statsCmd = getCommand("stats");
        if (statsCmd != null) {
            statsCmd.setExecutor(new StatsCommand(this, fruitManager, statsGUI));
        }
        PluginCommand bountyCmd = getCommand("bounty");
        if (bountyCmd != null) {
            BountyCommand bountyExecutor = new BountyCommand(this, fruitManager, storage);
            bountyCmd.setExecutor(bountyExecutor);
            bountyCmd.setTabCompleter(bountyExecutor);
        }
        PluginCommand shopCmd = getCommand("shop");
        if (shopCmd != null) {
            shopCmd.setExecutor(new ShopCommand(shopGUI));
        }
        PluginCommand packCmd = getCommand("pack");
        if (packCmd != null) {
            packCmd.setExecutor(new PackCommand(resourcePackManager));
        }
        PluginCommand boardCmd = getCommand("board");
        if (boardCmd != null) {
            boardCmd.setExecutor(new BoardCommand(this, scoreboardManager));
        }
        PluginCommand raceCmd = getCommand("race");
        if (raceCmd != null) {
            RaceCommand raceExecutor = new RaceCommand(this, fruitManager, raceManager, raceGUI);
            raceCmd.setExecutor(raceExecutor);
            raceCmd.setTabCompleter(raceExecutor);
        }

        PluginCommand fruitCmd = getCommand("fruit");
        if (fruitCmd != null) {
            FruitCommand executor = new FruitCommand(this, fruitManager, hakiManager, encyclopediaGUI);
            fruitCmd.setExecutor(executor);
            fruitCmd.setTabCompleter(executor);
        }
        PluginCommand hakiCmd = getCommand("haki");
        if (hakiCmd != null) {
            HakiCommand executor = new HakiCommand(this, fruitManager, hakiManager);
            hakiCmd.setExecutor(executor);
            hakiCmd.setTabCompleter(executor);
        }

        PlayerCommand playerExecutor = new PlayerCommand(this, fruitManager, encyclopediaGUI);
        for (String name : new String[]{"myprofile", "skills", "syncitems", "codex"}) {
            PluginCommand cmd = getCommand(name);
            if (cmd != null) {
                cmd.setExecutor(playerExecutor);
                cmd.setTabCompleter(playerExecutor);
            }
        }

        PluginCommand adminCmd = getCommand("opadmin");
        if (adminCmd != null) {
            AdminCommand adminExecutor = new AdminCommand(this, fruitManager, hakiManager, itemFactory, supplyDropManager, progressionManager, resourcePackManager);
            adminCmd.setExecutor(adminExecutor);
            adminCmd.setTabCompleter(adminExecutor);
        }
    }

    public Component prefix() {
        String raw = getConfig().getString("general.chat-prefix", "${config.chatPrefix}");
        return Component.text(raw + " ", NamedTextColor.GOLD);
    }

    public SQLiteStorage getStorage() {
        return storage;
    }

    public ItemFactory getItemFactory() {
        return itemFactory;
    }

    public FruitManager getFruitManager() {
        return fruitManager;
    }

    public HakiManager getHakiManager() {
        return hakiManager;
    }

    public ProgressionManager getProgressionManager() {
        return progressionManager;
    }

    public SupplyDropManager getSupplyDropManager() {
        return supplyDropManager;
    }

    public ResourcePackManager getResourcePackManager() {
        return resourcePackManager;
    }

    public ScoreboardManager getScoreboardManager() {
        return scoreboardManager;
    }

    public WeaponManager getWeaponManager() {
        return weaponManager;
    }

    public StructureManager getStructureManager() {
        return structureManager;
    }

    public VisualAuraManager getVisualAuraManager() {
        return visualAuraManager;
    }

    public RaceManager getRaceManager() {
        return raceManager;
    }

    public EncyclopediaGUI getEncyclopediaGUI() {
        return encyclopediaGUI;
    }

    public StatsGUI getStatsGUI() {
        return statsGUI;
    }

    public RaceGUI getRaceGUI() {
        return raceGUI;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/FruitRarity.java',
      language: 'java',
      category: 'java',
      description: 'Enum độ hiếm Trái Ác Quỷ cho tỷ lệ quay số 70% Thường, 25% Hiếm, 5% Huyền Thoại.',
      content: `package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum FruitRarity {
    COMMON("Thường", NamedTextColor.GREEN, 70),
    RARE("Hiếm", NamedTextColor.AQUA, 25),
    LEGENDARY("Huyền Thoại", NamedTextColor.GOLD, 5);

    private final String displayName;
    private final NamedTextColor color;
    private final int defaultWeight;

    FruitRarity(String displayName, NamedTextColor color, int defaultWeight) {
        this.displayName = displayName;
        this.color = color;
        this.defaultWeight = defaultWeight;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public int getDefaultWeight() {
        return defaultWeight;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/FruitType.java',
      language: 'java',
      category: 'java',
      description: 'Enum phân loại hệ Trái Ác Quỷ theo chuẩn Bách Khoa One Piece.',
      content: `package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum FruitType {
    LOGIA("Hệ Tự Nhiên (Logia)", NamedTextColor.RED),
    ZOAN_NORMAL("Zoan Thường", NamedTextColor.GREEN),
    ZOAN_ANCIENT("Zoan Cổ Đại", NamedTextColor.DARK_AQUA),
    ZOAN_MYTHICAL("Zoan Thần Thoại", NamedTextColor.GOLD),
    PARAMECIA("Hệ Siêu Nhân (Paramecia)", NamedTextColor.AQUA),
    ARTIFICIAL("Trái Nhân Tạo", NamedTextColor.GRAY),
    MOVIE("Ngoại Truyện (Movie)", NamedTextColor.LIGHT_PURPLE);

    private final String displayName;
    private final NamedTextColor color;

    FruitType(String displayName, NamedTextColor color) {
        this.displayName = displayName;
        this.color = color;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public boolean isZoan() {
        return this == ZOAN_NORMAL || this == ZOAN_ANCIENT || this == ZOAN_MYTHICAL;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/HakiType.java',
      language: 'java',
      category: 'java',
      description: 'Enum 3 loại Haki (Vũ Trang, Quan Sát, Bá Vương).',
      content: `package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum HakiType {
    ARMAMENT("armament", "Haki Vũ Trang", NamedTextColor.DARK_RED),
    OBSERVATION("observation", "Haki Quan Sát", NamedTextColor.AQUA),
    CONQUEROR("conqueror", "Haki Bá Vương", NamedTextColor.GOLD);

    private final String id;
    private final String displayName;
    private final NamedTextColor color;

    HakiType(String id, String displayName, NamedTextColor color) {
        this.id = id;
        this.displayName = displayName;
        this.color = color;
    }

    public String getId() {
        return id;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public static HakiType fromId(String input) {
        if (input == null) return null;
        for (HakiType type : values()) {
            if (type.id.equalsIgnoreCase(input)) {
                return type;
            }
        }
        return null;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/PlayerProfile.java',
      language: 'java',
      category: 'java',
      description: 'Hồ sơ RPG người chơi tách rõ Nhóm Thể Lực vĩnh viễn (Cấp, Điểm Tiềm Năng, Vitality/Stamina/Melee, Haki, Bounty) và Nhóm Trái Ác Quỷ (Fruit + Thông Thạo).',
      content: `package com.onepiece.fruits.model;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerProfile {

    private final UUID uuid;
    private String playerName;

    // ====== NHÓM B: TRÁI ÁC QUỶ (Xóa sạch khi tẩy trái bằng Tinh Chất Đá Biển) ======
    private String fruitId;
    private int fruitMastery;
    private double fruitMasteryXp;

    // ====== NHÓM A: THỂ LỰC & HAKI & BOUNTY (Giữ nguyên vĩnh viễn khi tẩy trái) ======
    private int characterLevel;
    private double characterXp;
    private int statPoints;
    private int vitality;
    private int staminaStat;
    private int meleeStat;
    private long bounty;

    private int armamentLevel;
    private int observationLevel;
    private int conquerorLevel;
    private boolean armamentUnlocked;
    private boolean observationUnlocked;
    private boolean conquerorUnlocked;
    private double meleeDamageDealt;
    private int mobsKilled;
    private double damageTaken;

    private double stamina;
    private double maxStamina;

    // ====== NHÓM C: HỆ THỐNG CHỦNG TỘC (Lưu vĩnh viễn + Giữ nguyên khi tẩy trái) ======
    private String raceId = "none";
    private boolean raceChosen = false;
    private String raceSubVariant = "";
    private String activeTitle = "";

    // Trạng thái phiên chiến đấu (không cần ghi xuống DB)
    private volatile boolean armamentActive;
    private volatile boolean observationActive;
    private volatile boolean zoanHybridActive;
    private volatile boolean submergedInDeepWater;
    private volatile int observationDodges;
    private volatile long lastDodgeRechargeMs;
    private volatile long fruitNullifiedUntilMs;
    private volatile long yomiReviveCooldownUntilMs;
    private volatile double activeSkillDamageBonus = 1.0;

    // Trạng thái kỹ năng Chủng Tộc & Hào quang 3D tạm thời
    private volatile boolean lunarianSpeedMode;
    private volatile boolean flameFlightGranted;
    private volatile long adaptationUntilMs;
    private volatile long combatInstinctUntilMs;
    private volatile long limitBreakUntilMs;
    private volatile long beastStepUntilMs;
    private volatile long sulongUntilMs;
    private volatile long flameGuardUntilMs;
    private volatile long flameFlightUntilMs;
    private volatile long flameAwakeningUntilMs;
    private volatile long skyVisionUntilMs;
    private volatile long thirdEyeVisionUntilMs;
    private volatile long mindFocusUntilMs;
    private volatile long voiceOfAllThingsUntilMs;
    private volatile long ironBodyUntilMs;
    private volatile long titanFormUntilMs;
    private volatile long ironWillUntilMs;
    private volatile long ancientBloodUntilMs;
    private volatile long oniRageUntilMs;
    private volatile long demonSpiritUntilMs;
    private volatile long awakenedDemonUntilMs;
    private volatile long longReachUntilMs;
    private volatile long bodyControlUntilMs;
    private volatile long limbMasteryUntilMs;
    private volatile long conquerorAuraUntilMs;
    private volatile long stunImmunityUntilMs;

    // Trạng thái Gear (Gomu 1/2/3/4/5) & Hình Thái / Bay / Nội tại đặc thù của 32 Trái Ác Quỷ
    private volatile int gomuGear = 1;
    private volatile long gomuGearUntilMs;
    private volatile boolean gomuSnakeman;
    private volatile String activeFruitForm = "";
    private volatile long activeFruitFormUntilMs;
    private volatile long fruitFlightUntilMs;
    private volatile boolean fruitFlightGranted;
    private volatile long goroReviveCooldownUntilMs;
    private volatile long phoenixAutoHealCooldownUntilMs;
    private volatile long opeRoomUntilMs;

    private final Map<String, Long> skillCooldowns = new ConcurrentHashMap<>();

    public PlayerProfile(UUID uuid, String playerName, String fruitId,
                         int armamentLevel, int observationLevel, int conquerorLevel,
                         double stamina, double maxStamina, int initialDodges,
                         int characterLevel, double characterXp, int statPoints,
                         int vitality, int staminaStat, int meleeStat,
                         int fruitMastery, double fruitMasteryXp, long bounty,
                         boolean armamentUnlocked, boolean observationUnlocked, boolean conquerorUnlocked,
                         double meleeDamageDealt, int mobsKilled, double damageTaken,
                         String raceId, boolean raceChosen, String raceSubVariant, String activeTitle) {
        this.uuid = uuid;
        this.playerName = playerName != null ? playerName : uuid.toString().substring(0, 8);
        this.fruitId = fruitId;
        this.armamentLevel = Math.max(1, armamentLevel);
        this.observationLevel = Math.max(1, observationLevel);
        this.conquerorLevel = Math.max(1, conquerorLevel);
        this.characterLevel = Math.max(1, characterLevel);
        this.characterXp = Math.max(0.0, characterXp);
        this.statPoints = Math.max(0, statPoints);
        this.vitality = Math.max(0, vitality);
        this.staminaStat = Math.max(0, staminaStat);
        this.meleeStat = Math.max(0, meleeStat);
        this.fruitMastery = Math.max(0, fruitMastery);
        this.fruitMasteryXp = Math.max(0.0, fruitMasteryXp);
        this.bounty = Math.max(0L, bounty);
        this.armamentUnlocked = armamentUnlocked;
        this.observationUnlocked = observationUnlocked;
        this.conquerorUnlocked = conquerorUnlocked;
        this.meleeDamageDealt = Math.max(0.0, meleeDamageDealt);
        this.mobsKilled = Math.max(0, mobsKilled);
        this.damageTaken = Math.max(0.0, damageTaken);
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.max(0.0, Math.min(stamina, this.maxStamina));
        this.observationDodges = initialDodges;
        this.lastDodgeRechargeMs = System.currentTimeMillis();
        this.raceId = (raceId != null && !raceId.isBlank()) ? raceId : "none";
        this.raceChosen = raceChosen;
        this.raceSubVariant = raceSubVariant != null ? raceSubVariant : "";
        this.activeTitle = activeTitle != null ? activeTitle : "";
    }

    public static PlayerProfile createNewStarter(UUID uuid, String playerName, String starterFruitId,
                                                 double baseMaxStamina, int initialDodges) {
        return new PlayerProfile(
                uuid, playerName, starterFruitId,
                1, 1, 1,
                baseMaxStamina, baseMaxStamina, initialDodges,
                1, 0.0, 0,
                0, 0, 0,
                0, 0.0, 0L,
                false, false, false,
                0.0, 0, 0.0,
                "none", false, "", ""
        );
    }

    public UUID getUuid() {
        return uuid;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        if (playerName != null && !playerName.isBlank()) {
            this.playerName = playerName;
        }
    }

    public String getFruitId() {
        return fruitId;
    }

    public void setFruitId(String fruitId) {
        this.fruitId = fruitId;
        this.zoanHybridActive = false;
        clearFruitFormStates();
        this.skillCooldowns.clear();
    }

    /**
     * Xóa sạch Trái Ác Quỷ & Thông Thạo Trái (khi tẩy trái bằng Tinh Chất Đá Biển),
     * giữ nguyên hoàn toàn Cấp Nhân Vật, Điểm Tiềm Năng, Thể Chất, Thể Lực, Cận Chiến, Bounty và Haki!
     */
    public void resetFruitProgressionOnly() {
        this.fruitId = "none";
        this.fruitMastery = 0;
        this.fruitMasteryXp = 0.0;
        this.zoanHybridActive = false;
        this.submergedInDeepWater = false;
        clearFruitFormStates();
        this.skillCooldowns.clear();
    }

    public int getFruitMastery() {
        return fruitMastery;
    }

    public void setFruitMastery(int fruitMastery) {
        this.fruitMastery = Math.max(0, Math.min(200, fruitMastery));
    }

    public double getFruitMasteryXp() {
        return fruitMasteryXp;
    }

    public void setFruitMasteryXp(double fruitMasteryXp) {
        this.fruitMasteryXp = Math.max(0.0, fruitMasteryXp);
    }

    public double getXpForNextMasteryLevel() {
        return 40.0 + (fruitMastery * 14.0);
    }

    public static int getRequiredMasteryForSkill(int skillIndex) {
        if (skillIndex <= 1) {
            return 0;
        }
        // Cứ lên 1 cấp Thông Thạo mở 1 kỹ năng mới: Lv.1 -> Chiêu 3, Lv.2 -> Chiêu 4, Lv.3 -> Chiêu 5
        return skillIndex - 1;
    }

    public static String getSkillTierLabel(int skillIndex) {
        return switch (skillIndex) {
            case 0 -> "Cơ Bản I (Hồi Nhanh)";
            case 1 -> "Cơ Bản II (Hồi Nhanh)";
            case 2 -> "★ Chiêu Đặc Biệt I";
            case 3 -> "★★ Siêu Kỹ Năng";
            case 4 -> "★★★ Tuyệt Kỹ I";
            case 5 -> "★★★★ Tuyệt Kỹ II";
            case 6 -> "★★★★★ Thức Tỉnh";
            default -> "✦ Thần Thức Tối Thượng";
        };
    }

    public static String getSpecialAbilitySummary(FruitType type, int skillIndex) {
        if (skillIndex <= 1) {
            return null;
        }
        if (skillIndex == 2) {
            if (type == FruitType.LOGIA) {
                return "Kỹ năng đặc biệt: Bùng Nổ Nguyên Tố 5.5 block + hiệu ứng hệ";
            }
            if (type != null && type.isZoan()) {
                return "Kỹ năng đặc biệt: Cuồng Nộ Thú Vương (Giáp Hấp Thụ + Tốc Độ + Sóng Gầm)";
            }
            return "Kỹ năng đặc biệt: Trường Lực Dị Năng làm yếu địch & hồi +12 Stamina";
        }
        if (skillIndex == 3) {
            return "Kỹ năng đặc biệt: Siêu Xuyên Giáp (+25% sát thương, làm chậm & hút máu)";
        }
        return "Kỹ năng Thức Tỉnh: Chấn Động 8 block (+45% sát thương & Giáp Thức Tỉnh 4s)";
    }

    public boolean isSkillUnlocked(int skillIndex) {
        return fruitMastery >= getRequiredMasteryForSkill(skillIndex);
    }

    public double getActiveSkillDamageBonus() {
        return activeSkillDamageBonus;
    }

    public void setActiveSkillDamageBonus(double activeSkillDamageBonus) {
        this.activeSkillDamageBonus = Math.max(0.5, activeSkillDamageBonus);
    }

    public double getMasteryDamageMultiplier() {
        // Mỗi cấp tăng +8% sát thương kỹ năng (tối đa +160% ở Lv.20+)
        return 1.0 + Math.min(1.60, fruitMastery * 0.08);
    }

    public double getMasteryCooldownMultiplier() {
        // Mỗi cấp giảm 5% thời gian hồi chiêu (tối đa giảm 50% ở Lv.10+)
        return Math.max(0.50, 1.0 - (fruitMastery * 0.05));
    }

    public int getCharacterLevel() {
        return characterLevel;
    }

    public void setCharacterLevel(int characterLevel) {
        this.characterLevel = Math.max(1, characterLevel);
    }

    public double getCharacterXp() {
        return characterXp;
    }

    public void setCharacterXp(double characterXp) {
        this.characterXp = Math.max(0.0, characterXp);
    }

    public double getXpForNextCharacterLevel() {
        return 100.0 + ((characterLevel - 1) * 55.0);
    }

    public int getStatPoints() {
        return statPoints;
    }

    public void setStatPoints(int statPoints) {
        this.statPoints = Math.max(0, statPoints);
    }

    public void addStatPoints(int delta) {
        this.statPoints = Math.max(0, this.statPoints + delta);
    }

    public int getVitality() {
        return vitality;
    }

    public void setVitality(int vitality) {
        this.vitality = Math.max(0, vitality);
    }

    public int getStaminaStat() {
        return staminaStat;
    }

    public void setStaminaStat(int staminaStat) {
        this.staminaStat = Math.max(0, staminaStat);
    }

    public int getMeleeStat() {
        return meleeStat;
    }

    public void setMeleeStat(int meleeStat) {
        this.meleeStat = Math.max(0, meleeStat);
    }

    public long getBounty() {
        return bounty;
    }

    public void setBounty(long bounty) {
        this.bounty = Math.max(0L, bounty);
    }

    public void addBounty(long amount) {
        if (amount > 0) {
            this.bounty = Math.max(0L, this.bounty + amount);
        }
    }

    public boolean isArmamentUnlocked() {
        return armamentUnlocked;
    }

    public void setArmamentUnlocked(boolean armamentUnlocked) {
        this.armamentUnlocked = armamentUnlocked;
    }

    public boolean isObservationUnlocked() {
        return observationUnlocked;
    }

    public void setObservationUnlocked(boolean observationUnlocked) {
        this.observationUnlocked = observationUnlocked;
    }

    public boolean isConquerorUnlocked() {
        return conquerorUnlocked;
    }

    public void setConquerorUnlocked(boolean conquerorUnlocked) {
        this.conquerorUnlocked = conquerorUnlocked;
    }

    public boolean isHakiUnlocked(HakiType type) {
        return switch (type) {
            case ARMAMENT -> armamentUnlocked;
            case OBSERVATION -> observationUnlocked;
            case CONQUEROR -> conquerorUnlocked;
        };
    }

    public double getMeleeDamageDealt() {
        return meleeDamageDealt;
    }

    public void addMeleeDamageDealt(double amount) {
        if (amount > 0) this.meleeDamageDealt += amount;
    }

    public int getMobsKilled() {
        return mobsKilled;
    }

    public void incrementMobsKilled() {
        this.mobsKilled++;
    }

    public double getDamageTaken() {
        return damageTaken;
    }

    public void addDamageTaken(double amount) {
        if (amount > 0) this.damageTaken += amount;
    }

    public int getArmamentLevel() {
        return armamentLevel;
    }

    public void setArmamentLevel(int armamentLevel) {
        this.armamentLevel = Math.max(1, Math.min(10, armamentLevel));
    }

    public int getObservationLevel() {
        return observationLevel;
    }

    public void setObservationLevel(int observationLevel) {
        this.observationLevel = Math.max(1, Math.min(10, observationLevel));
    }

    public int getConquerorLevel() {
        return conquerorLevel;
    }

    public void setConquerorLevel(int conquerorLevel) {
        this.conquerorLevel = Math.max(1, Math.min(10, conquerorLevel));
    }

    public double getStamina() {
        return stamina;
    }

    public void setStamina(double stamina) {
        this.stamina = Math.max(0.0, Math.min(this.maxStamina, stamina));
    }

    public double getMaxStamina() {
        return maxStamina;
    }

    public void setMaxStamina(double maxStamina) {
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.min(this.stamina, this.maxStamina);
    }

    public boolean consumeStamina(double amount) {
        if (this.stamina < amount) {
            return false;
        }
        this.stamina = Math.max(0.0, this.stamina - amount);
        return true;
    }

    public void addStamina(double amount) {
        this.stamina = Math.min(this.maxStamina, Math.max(0.0, this.stamina + amount));
    }

    public boolean isArmamentActive() {
        return armamentActive && armamentUnlocked;
    }

    public void setArmamentActive(boolean armamentActive) {
        this.armamentActive = armamentActive && armamentUnlocked;
    }

    public boolean isObservationActive() {
        return observationActive && observationUnlocked;
    }

    public void setObservationActive(boolean observationActive) {
        this.observationActive = observationActive && observationUnlocked;
    }

    public boolean isZoanHybridActive() {
        return zoanHybridActive;
    }

    public void setZoanHybridActive(boolean zoanHybridActive) {
        this.zoanHybridActive = zoanHybridActive;
    }

    public boolean isSubmergedInDeepWater() {
        return submergedInDeepWater;
    }

    public void setSubmergedInDeepWater(boolean submergedInDeepWater) {
        this.submergedInDeepWater = submergedInDeepWater;
    }

    public int getObservationDodges() {
        return observationDodges;
    }

    public void setObservationDodges(int observationDodges) {
        this.observationDodges = Math.max(0, observationDodges);
    }

    public long getLastDodgeRechargeMs() {
        return lastDodgeRechargeMs;
    }

    public void setLastDodgeRechargeMs(long lastDodgeRechargeMs) {
        this.lastDodgeRechargeMs = lastDodgeRechargeMs;
    }

    public boolean isFruitNullified() {
        return System.currentTimeMillis() < fruitNullifiedUntilMs;
    }

    public void nullifyFruitForSeconds(int seconds) {
        long target = System.currentTimeMillis() + (seconds * 1000L);
        if (target > this.fruitNullifiedUntilMs) {
            this.fruitNullifiedUntilMs = target;
        }
        this.zoanHybridActive = false;
        clearFruitFormStates();
    }

    public boolean canUseYomiRevive() {
        return System.currentTimeMillis() >= yomiReviveCooldownUntilMs;
    }

    public double getRemainingYomiReviveSeconds() {
        long diff = yomiReviveCooldownUntilMs - System.currentTimeMillis();
        return diff <= 0 ? 0.0 : diff / 1000.0;
    }

    public void markYomiReviveUsed(int cooldownSeconds) {
        this.yomiReviveCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public int getActiveGomuGear() {
        if (gomuGear <= 1 || System.currentTimeMillis() >= gomuGearUntilMs) {
            gomuGear = 1;
            return 1;
        }
        return gomuGear;
    }

    public void activateGomuGear(int gear, long durationMs) {
        this.gomuGear = Math.max(1, Math.min(5, gear));
        this.gomuGearUntilMs = (gear <= 1) ? 0L : (System.currentTimeMillis() + Math.max(1000L, durationMs));
    }

    public boolean isGomuSnakeman() {
        return gomuSnakeman;
    }

    public boolean toggleGomuSnakeman() {
        this.gomuSnakeman = !this.gomuSnakeman;
        return this.gomuSnakeman;
    }

    public String getActiveFruitForm() {
        if (activeFruitForm == null || activeFruitForm.isEmpty() || System.currentTimeMillis() >= activeFruitFormUntilMs) {
            activeFruitForm = "";
            return "";
        }
        return activeFruitForm;
    }

    public void activateFruitForm(String formId, long durationMs) {
        this.activeFruitForm = formId != null ? formId : "";
        this.activeFruitFormUntilMs = this.activeFruitForm.isEmpty() ? 0L : (System.currentTimeMillis() + Math.max(1000L, durationMs));
    }

    public void grantFruitFlight(long durationMs) {
        this.fruitFlightUntilMs = System.currentTimeMillis() + Math.max(1000L, durationMs);
        this.fruitFlightGranted = true;
    }

    public boolean isFruitFlightActive() {
        return System.currentTimeMillis() < fruitFlightUntilMs;
    }

    public boolean isFruitFlightGranted() {
        return fruitFlightGranted;
    }

    public void setFruitFlightGranted(boolean fruitFlightGranted) {
        this.fruitFlightGranted = fruitFlightGranted;
        if (!fruitFlightGranted) {
            this.fruitFlightUntilMs = 0L;
        }
    }

    public boolean canUseGoroRevive() {
        return System.currentTimeMillis() >= goroReviveCooldownUntilMs;
    }

    public void markGoroReviveUsed(int cooldownSeconds) {
        this.goroReviveCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public boolean canUsePhoenixAutoHeal() {
        return System.currentTimeMillis() >= phoenixAutoHealCooldownUntilMs;
    }

    public void markPhoenixAutoHealUsed(int cooldownSeconds) {
        this.phoenixAutoHealCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public boolean isOpeRoomActive() {
        return System.currentTimeMillis() < opeRoomUntilMs;
    }

    public void activateOpeRoom(long durationMs) {
        this.opeRoomUntilMs = System.currentTimeMillis() + Math.max(1000L, durationMs);
    }

    public void clearFruitFormStates() {
        this.gomuGear = 1;
        this.gomuGearUntilMs = 0L;
        this.activeFruitForm = "";
        this.activeFruitFormUntilMs = 0L;
        this.fruitFlightUntilMs = 0L;
        this.opeRoomUntilMs = 0L;
    }

    public double getRemainingCooldownSeconds(String key) {
        Long until = skillCooldowns.get(key);
        if (until == null) return 0.0;
        long diff = until - System.currentTimeMillis();
        return diff <= 0 ? 0.0 : diff / 1000.0;
    }

    public void setCooldownSeconds(String key, double seconds) {
        skillCooldowns.put(key, System.currentTimeMillis() + (long) (seconds * 1000.0));
    }

    public void clearAllCooldowns() {
        this.skillCooldowns.clear();
        this.yomiReviveCooldownUntilMs = 0L;
        this.goroReviveCooldownUntilMs = 0L;
        this.phoenixAutoHealCooldownUntilMs = 0L;
        this.fruitNullifiedUntilMs = 0L;
    }

    // =========================================================================
    // HỆ THỐNG CHỦNG TỘC (RACE SYSTEM) GETTERS / SETTERS & TRẠNG THÁI BUFF
    // =========================================================================

    public String getRaceId() { return raceId; }
    public void setRaceId(String raceId) { this.raceId = (raceId != null && !raceId.isBlank()) ? raceId : "none"; }
    public boolean hasRace() { return raceId != null && !raceId.isBlank() && !"none".equalsIgnoreCase(raceId); }

    public boolean hasChosenRace() { return raceChosen; }
    public void setRaceChosen(boolean raceChosen) { this.raceChosen = raceChosen; }

    public String getRaceSubVariant() { return raceSubVariant; }
    public void setRaceSubVariant(String raceSubVariant) { this.raceSubVariant = raceSubVariant != null ? raceSubVariant : ""; }

    public String getActiveTitle() { return activeTitle; }
    public void setActiveTitle(String activeTitle) { this.activeTitle = activeTitle != null ? activeTitle : ""; }

    public boolean isLunarianSpeedMode() { return lunarianSpeedMode; }
    public void setLunarianSpeedMode(boolean lunarianSpeedMode) { this.lunarianSpeedMode = lunarianSpeedMode; }

    public boolean wasFlameFlightGranted() { return flameFlightGranted; }
    public void setFlameFlightGranted(boolean flameFlightGranted) { this.flameFlightGranted = flameFlightGranted; }

    public boolean isAdaptationActive() { return System.currentTimeMillis() < adaptationUntilMs; }
    public void setAdaptationUntilMs(long untilMs) { this.adaptationUntilMs = untilMs; }

    public boolean isCombatInstinctActive() { return System.currentTimeMillis() < combatInstinctUntilMs; }
    public void setCombatInstinctUntilMs(long untilMs) { this.combatInstinctUntilMs = untilMs; }

    public boolean isLimitBreakActive() { return System.currentTimeMillis() < limitBreakUntilMs; }
    public void setLimitBreakUntilMs(long untilMs) { this.limitBreakUntilMs = untilMs; }

    public boolean isBeastStepActive() { return System.currentTimeMillis() < beastStepUntilMs; }
    public void setBeastStepUntilMs(long untilMs) { this.beastStepUntilMs = untilMs; }

    public boolean isSulongActive() { return System.currentTimeMillis() < sulongUntilMs; }
    public void setSulongUntilMs(long untilMs) { this.sulongUntilMs = untilMs; }

    public boolean isFlameGuardActive() { return System.currentTimeMillis() < flameGuardUntilMs; }
    public void setFlameGuardUntilMs(long untilMs) { this.flameGuardUntilMs = untilMs; }

    public boolean isFlameFlightActive() { return System.currentTimeMillis() < flameFlightUntilMs; }
    public void setFlameFlightUntilMs(long untilMs) { this.flameFlightUntilMs = untilMs; }

    public boolean isFlameAwakeningActive() { return System.currentTimeMillis() < flameAwakeningUntilMs; }
    public void setFlameAwakeningUntilMs(long untilMs) { this.flameAwakeningUntilMs = untilMs; }

    public boolean isSkyVisionActive() { return System.currentTimeMillis() < skyVisionUntilMs; }
    public void setSkyVisionUntilMs(long untilMs) { this.skyVisionUntilMs = untilMs; }

    public boolean isThirdEyeVisionActive() { return System.currentTimeMillis() < thirdEyeVisionUntilMs; }
    public void setThirdEyeVisionUntilMs(long untilMs) { this.thirdEyeVisionUntilMs = untilMs; }

    public boolean isMindFocusActive() { return System.currentTimeMillis() < mindFocusUntilMs; }
    public void setMindFocusUntilMs(long untilMs) { this.mindFocusUntilMs = untilMs; }

    public boolean isVoiceOfAllThingsActive() { return System.currentTimeMillis() < voiceOfAllThingsUntilMs; }
    public void setVoiceOfAllThingsUntilMs(long untilMs) { this.voiceOfAllThingsUntilMs = untilMs; }

    public boolean isIronBodyActive() { return System.currentTimeMillis() < ironBodyUntilMs; }
    public void setIronBodyUntilMs(long untilMs) { this.ironBodyUntilMs = untilMs; }

    public boolean isTitanFormActive() { return System.currentTimeMillis() < titanFormUntilMs; }
    public void setTitanFormUntilMs(long untilMs) { this.titanFormUntilMs = untilMs; }

    public boolean isIronWillActive() { return System.currentTimeMillis() < ironWillUntilMs; }
    public void setIronWillUntilMs(long untilMs) { this.ironWillUntilMs = untilMs; }

    public boolean isAncientBloodActive() { return System.currentTimeMillis() < ancientBloodUntilMs; }
    public void setAncientBloodUntilMs(long untilMs) { this.ancientBloodUntilMs = untilMs; }

    public boolean isOniRageActive() { return System.currentTimeMillis() < oniRageUntilMs; }
    public void setOniRageUntilMs(long untilMs) { this.oniRageUntilMs = untilMs; }

    public boolean isDemonSpiritActive() { return System.currentTimeMillis() < demonSpiritUntilMs; }
    public void setDemonSpiritUntilMs(long untilMs) { this.demonSpiritUntilMs = untilMs; }

    public boolean isAwakenedDemonActive() { return System.currentTimeMillis() < awakenedDemonUntilMs; }
    public void setAwakenedDemonUntilMs(long untilMs) { this.awakenedDemonUntilMs = untilMs; }

    public boolean isLongReachActive() { return System.currentTimeMillis() < longReachUntilMs; }
    public void setLongReachUntilMs(long untilMs) { this.longReachUntilMs = untilMs; }

    public boolean isBodyControlActive() { return System.currentTimeMillis() < bodyControlUntilMs; }
    public void setBodyControlUntilMs(long untilMs) { this.bodyControlUntilMs = untilMs; }

    public boolean isLimbMasteryActive() { return System.currentTimeMillis() < limbMasteryUntilMs; }
    public void setLimbMasteryUntilMs(long untilMs) { this.limbMasteryUntilMs = untilMs; }

    public boolean isConquerorAuraActive() { return System.currentTimeMillis() < conquerorAuraUntilMs; }
    public void setConquerorAuraUntilMs(long untilMs) { this.conquerorAuraUntilMs = untilMs; }

    public boolean isStunImmune() { return System.currentTimeMillis() < stunImmunityUntilMs; }
    public void setStunImmunityUntilMs(long untilMs) { this.stunImmunityUntilMs = untilMs; }

    public void clearAllRaceBuffs() {
        this.lunarianSpeedMode = false;
        this.flameFlightGranted = false;
        this.adaptationUntilMs = 0L;
        this.combatInstinctUntilMs = 0L;
        this.limitBreakUntilMs = 0L;
        this.beastStepUntilMs = 0L;
        this.sulongUntilMs = 0L;
        this.flameGuardUntilMs = 0L;
        this.flameFlightUntilMs = 0L;
        this.flameAwakeningUntilMs = 0L;
        this.skyVisionUntilMs = 0L;
        this.thirdEyeVisionUntilMs = 0L;
        this.mindFocusUntilMs = 0L;
        this.voiceOfAllThingsUntilMs = 0L;
        this.ironBodyUntilMs = 0L;
        this.titanFormUntilMs = 0L;
        this.ironWillUntilMs = 0L;
        this.ancientBloodUntilMs = 0L;
        this.oniRageUntilMs = 0L;
        this.demonSpiritUntilMs = 0L;
        this.awakenedDemonUntilMs = 0L;
        this.longReachUntilMs = 0L;
        this.bodyControlUntilMs = 0L;
        this.limbMasteryUntilMs = 0L;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/storage/SQLiteStorage.java',
      language: 'java',
      category: 'java',
      description: 'Tầng lưu trữ SQLite bất đồng bộ (tự động migrate cột RPG mới + truy vấn Top 10 Bounty) không gây lag TPS.',
      content: `package com.onepiece.fruits.storage;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;

import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;

public final class SQLiteStorage {

    public record BountyEntry(UUID uuid, String playerName, long bounty, String fruitId, int characterLevel) {
    }

    private final OnePiecePlugin plugin;
    private final File dbFile;
    private final ExecutorService dbExecutor;
    private Connection connection;

    public SQLiteStorage(OnePiecePlugin plugin, File dbFile) {
        this.plugin = plugin;
        this.dbFile = dbFile;
        this.dbExecutor = Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "OnePiece-SQLite-Worker");
            t.setDaemon(true);
            return t;
        });
    }

    public void initialize() {
        if (!plugin.getDataFolder().exists()) {
            plugin.getDataFolder().mkdirs();
        }
        try {
            Class.forName("org.sqlite.JDBC");
            this.connection = DriverManager.getConnection("jdbc:sqlite:" + dbFile.getAbsolutePath());
            try (Statement st = connection.createStatement()) {
                st.execute("PRAGMA journal_mode=WAL;");
                st.execute("PRAGMA synchronous=NORMAL;");
                st.execute("""
                    CREATE TABLE IF NOT EXISTS player_profiles (
                        uuid TEXT PRIMARY KEY,
                        player_name TEXT NOT NULL DEFAULT '',
                        fruit_id TEXT NOT NULL,
                        armament_level INTEGER NOT NULL DEFAULT 1,
                        observation_level INTEGER NOT NULL DEFAULT 1,
                        conqueror_level INTEGER NOT NULL DEFAULT 1,
                        stamina REAL NOT NULL DEFAULT 100.0,
                        max_stamina REAL NOT NULL DEFAULT 100.0,
                        character_level INTEGER NOT NULL DEFAULT 1,
                        character_xp REAL NOT NULL DEFAULT 0.0,
                        stat_points INTEGER NOT NULL DEFAULT 0,
                        vitality INTEGER NOT NULL DEFAULT 0,
                        stamina_stat INTEGER NOT NULL DEFAULT 0,
                        melee_stat INTEGER NOT NULL DEFAULT 0,
                        fruit_mastery INTEGER NOT NULL DEFAULT 0,
                        fruit_mastery_xp REAL NOT NULL DEFAULT 0.0,
                        bounty INTEGER NOT NULL DEFAULT 0,
                        armament_unlocked INTEGER NOT NULL DEFAULT 0,
                        observation_unlocked INTEGER NOT NULL DEFAULT 0,
                        conqueror_unlocked INTEGER NOT NULL DEFAULT 0,
                        melee_damage_dealt REAL NOT NULL DEFAULT 0.0,
                        mobs_killed INTEGER NOT NULL DEFAULT 0,
                        damage_taken REAL NOT NULL DEFAULT 0.0,
                        race_id TEXT NOT NULL DEFAULT 'none',
                        race_chosen INTEGER NOT NULL DEFAULT 0,
                        race_sub_variant TEXT NOT NULL DEFAULT '',
                        active_title TEXT NOT NULL DEFAULT '',
                        updated_at INTEGER NOT NULL
                    );
                """);
                st.execute("""
                    CREATE TABLE IF NOT EXISTS player_race_progress (
                        uuid TEXT NOT NULL,
                        race_id TEXT NOT NULL,
                        evolution_tier INTEGER NOT NULL DEFAULT 1,
                        mastery_level INTEGER NOT NULL DEFAULT 1,
                        mastery_xp REAL NOT NULL DEFAULT 0.0,
                        core_quest_mask INTEGER NOT NULL DEFAULT 0,
                        quests_completed INTEGER NOT NULL DEFAULT 0,
                        q1 REAL NOT NULL DEFAULT 0.0,
                        q2 REAL NOT NULL DEFAULT 0.0,
                        q3 REAL NOT NULL DEFAULT 0.0,
                        q4 REAL NOT NULL DEFAULT 0.0,
                        q5 REAL NOT NULL DEFAULT 0.0,
                        boss_defeated INTEGER NOT NULL DEFAULT 0,
                        awakening_boss_defeated INTEGER NOT NULL DEFAULT 0,
                        hidden_quest_done INTEGER NOT NULL DEFAULT 0,
                        daily_date TEXT NOT NULL DEFAULT '',
                        daily_progress INTEGER NOT NULL DEFAULT 0,
                        daily_claimed INTEGER NOT NULL DEFAULT 0,
                        updated_at INTEGER NOT NULL,
                        PRIMARY KEY (uuid, race_id)
                    );
                """);
            }
            // Migrate an toàn nếu máy chủ đã có file onepiece.db từ phiên bản cũ
            migrateColumn("player_name", "TEXT NOT NULL DEFAULT ''");
            migrateColumn("character_level", "INTEGER NOT NULL DEFAULT 1");
            migrateColumn("character_xp", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("stat_points", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("vitality", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("stamina_stat", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("melee_stat", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("fruit_mastery", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("fruit_mastery_xp", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("bounty", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("armament_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("observation_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("conqueror_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("melee_damage_dealt", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("mobs_killed", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("damage_taken", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("race_id", "TEXT NOT NULL DEFAULT 'none'");
            migrateColumn("race_chosen", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("race_sub_variant", "TEXT NOT NULL DEFAULT ''");
            migrateColumn("active_title", "TEXT NOT NULL DEFAULT ''");
        } catch (Exception ex) {
            plugin.getLogger().log(Level.SEVERE, "Failed to initialize SQLite database!", ex);
        }
    }

    private void migrateColumn(String columnName, String columnDef) {
        try (Statement st = connection.createStatement()) {
            st.execute("ALTER TABLE player_profiles ADD COLUMN " + columnName + " " + columnDef + ";");
        } catch (SQLException ignored) {
            // Cột đã tồn tại
        }
    }

    private void ensureConnected() throws SQLException {
        if (connection == null || connection.isClosed()) {
            connection = DriverManager.getConnection("jdbc:sqlite:" + dbFile.getAbsolutePath());
        }
    }

    public CompletableFuture<Optional<PlayerProfile>> loadProfileAsync(UUID uuid, String fallbackName, int defaultDodges) {
        return CompletableFuture.supplyAsync(() -> loadProfileSync(uuid, fallbackName, defaultDodges), dbExecutor);
    }

    private Optional<PlayerProfile> loadProfileSync(UUID uuid, String fallbackName, int defaultDodges) {
        String sql = """
            SELECT player_name, fruit_id, armament_level, observation_level, conqueror_level, stamina, max_stamina,
                   character_level, character_xp, stat_points, vitality, stamina_stat, melee_stat,
                   fruit_mastery, fruit_mastery_xp, bounty,
                   armament_unlocked, observation_unlocked, conqueror_unlocked,
                   melee_damage_dealt, mobs_killed, damage_taken,
                   race_id, race_chosen, race_sub_variant, active_title
            FROM player_profiles WHERE uuid = ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        String savedName = rs.getString("player_name");
                        String effectiveName = (fallbackName != null && !fallbackName.isBlank())
                                ? fallbackName
                                : (savedName != null && !savedName.isBlank() ? savedName : uuid.toString().substring(0, 8));
                        return Optional.of(new PlayerProfile(
                                uuid,
                                effectiveName,
                                rs.getString("fruit_id"),
                                rs.getInt("armament_level"),
                                rs.getInt("observation_level"),
                                rs.getInt("conqueror_level"),
                                rs.getDouble("stamina"),
                                rs.getDouble("max_stamina"),
                                defaultDodges,
                                rs.getInt("character_level"),
                                rs.getDouble("character_xp"),
                                rs.getInt("stat_points"),
                                rs.getInt("vitality"),
                                rs.getInt("stamina_stat"),
                                rs.getInt("melee_stat"),
                                rs.getInt("fruit_mastery"),
                                rs.getDouble("fruit_mastery_xp"),
                                rs.getLong("bounty"),
                                rs.getInt("armament_unlocked") == 1,
                                rs.getInt("observation_unlocked") == 1,
                                rs.getInt("conqueror_unlocked") == 1,
                                rs.getDouble("melee_damage_dealt"),
                                rs.getInt("mobs_killed"),
                                rs.getDouble("damage_taken"),
                                rs.getString("race_id"),
                                rs.getInt("race_chosen") == 1,
                                rs.getString("race_sub_variant"),
                                rs.getString("active_title")
                        ));
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading SQLite profile for " + uuid, ex);
        }
        return Optional.empty();
    }

    public CompletableFuture<List<BountyEntry>> loadTopBountiesAsync(int limit) {
        return CompletableFuture.supplyAsync(() -> loadTopBountiesSync(limit), dbExecutor);
    }

    private List<BountyEntry> loadTopBountiesSync(int limit) {
        List<BountyEntry> out = new ArrayList<>();
        String sql = """
            SELECT uuid, player_name, bounty, fruit_id, character_level
            FROM player_profiles
            WHERE bounty > 0
            ORDER BY bounty DESC, character_level DESC
            LIMIT ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setInt(1, Math.max(1, Math.min(50, limit)));
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        UUID id = UUID.fromString(rs.getString("uuid"));
                        String name = rs.getString("player_name");
                        if (name == null || name.isBlank()) name = id.toString().substring(0, 8);
                        out.add(new BountyEntry(
                                id,
                                name,
                                rs.getLong("bounty"),
                                rs.getString("fruit_id"),
                                rs.getInt("character_level")
                        ));
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading Top Bounties from SQLite", ex);
        }
        return out;
    }

    public CompletableFuture<Void> saveProfileAsync(PlayerProfile profile) {
        return CompletableFuture.runAsync(() -> saveProfileSync(profile), dbExecutor);
    }

    public void saveProfileSync(PlayerProfile profile) {
        if (profile == null || profile.getFruitId() == null) return;
        String sql = """
            INSERT INTO player_profiles (
                uuid, player_name, fruit_id, armament_level, observation_level, conqueror_level,
                stamina, max_stamina, character_level, character_xp, stat_points,
                vitality, stamina_stat, melee_stat, fruit_mastery, fruit_mastery_xp, bounty,
                armament_unlocked, observation_unlocked, conqueror_unlocked,
                melee_damage_dealt, mobs_killed, damage_taken,
                race_id, race_chosen, race_sub_variant, active_title, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uuid) DO UPDATE SET
                player_name = excluded.player_name,
                fruit_id = excluded.fruit_id,
                armament_level = excluded.armament_level,
                observation_level = excluded.observation_level,
                conqueror_level = excluded.conqueror_level,
                stamina = excluded.stamina,
                max_stamina = excluded.max_stamina,
                character_level = excluded.character_level,
                character_xp = excluded.character_xp,
                stat_points = excluded.stat_points,
                vitality = excluded.vitality,
                stamina_stat = excluded.stamina_stat,
                melee_stat = excluded.melee_stat,
                fruit_mastery = excluded.fruit_mastery,
                fruit_mastery_xp = excluded.fruit_mastery_xp,
                bounty = excluded.bounty,
                armament_unlocked = excluded.armament_unlocked,
                observation_unlocked = excluded.observation_unlocked,
                conqueror_unlocked = excluded.conqueror_unlocked,
                melee_damage_dealt = excluded.melee_damage_dealt,
                mobs_killed = excluded.mobs_killed,
                damage_taken = excluded.damage_taken,
                race_id = excluded.race_id,
                race_chosen = excluded.race_chosen,
                race_sub_variant = excluded.race_sub_variant,
                active_title = excluded.active_title,
                updated_at = excluded.updated_at;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, profile.getUuid().toString());
                ps.setString(2, profile.getPlayerName());
                ps.setString(3, profile.getFruitId());
                ps.setInt(4, profile.getArmamentLevel());
                ps.setInt(5, profile.getObservationLevel());
                ps.setInt(6, profile.getConquerorLevel());
                ps.setDouble(7, profile.getStamina());
                ps.setDouble(8, profile.getMaxStamina());
                ps.setInt(9, profile.getCharacterLevel());
                ps.setDouble(10, profile.getCharacterXp());
                ps.setInt(11, profile.getStatPoints());
                ps.setInt(12, profile.getVitality());
                ps.setInt(13, profile.getStaminaStat());
                ps.setInt(14, profile.getMeleeStat());
                ps.setInt(15, profile.getFruitMastery());
                ps.setDouble(16, profile.getFruitMasteryXp());
                ps.setLong(17, profile.getBounty());
                ps.setInt(18, profile.isArmamentUnlocked() ? 1 : 0);
                ps.setInt(19, profile.isObservationUnlocked() ? 1 : 0);
                ps.setInt(20, profile.isConquerorUnlocked() ? 1 : 0);
                ps.setDouble(21, profile.getMeleeDamageDealt());
                ps.setInt(22, profile.getMobsKilled());
                ps.setDouble(23, profile.getDamageTaken());
                ps.setString(24, profile.getRaceId());
                ps.setInt(25, profile.hasChosenRace() ? 1 : 0);
                ps.setString(26, profile.getRaceSubVariant());
                ps.setString(27, profile.getActiveTitle());
                ps.setLong(28, System.currentTimeMillis());
                ps.executeUpdate();
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error saving SQLite profile for " + profile.getUuid(), ex);
        }
    }

    public CompletableFuture<Map<String, RaceProgress>> loadAllRaceProgressAsync(UUID uuid) {
        return CompletableFuture.supplyAsync(() -> loadAllRaceProgressSync(uuid), dbExecutor);
    }

    private Map<String, RaceProgress> loadAllRaceProgressSync(UUID uuid) {
        Map<String, RaceProgress> map = new HashMap<>();
        String sql = """
            SELECT race_id, evolution_tier, mastery_level, mastery_xp, core_quest_mask, quests_completed,
                   q1, q2, q3, q4, q5, boss_defeated, awakening_boss_defeated, hidden_quest_done,
                   daily_date, daily_progress, daily_claimed
            FROM player_race_progress WHERE uuid = ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        String raceId = rs.getString("race_id");
                        RaceProgress rp = new RaceProgress(
                                raceId,
                                rs.getInt("evolution_tier"),
                                rs.getInt("mastery_level"),
                                rs.getDouble("mastery_xp"),
                                rs.getInt("core_quest_mask"),
                                rs.getInt("quests_completed"),
                                rs.getDouble("q1"),
                                rs.getDouble("q2"),
                                rs.getDouble("q3"),
                                rs.getDouble("q4"),
                                rs.getDouble("q5"),
                                rs.getInt("boss_defeated") == 1,
                                rs.getInt("awakening_boss_defeated") == 1,
                                rs.getInt("hidden_quest_done") == 1,
                                rs.getString("daily_date"),
                                rs.getInt("daily_progress"),
                                rs.getInt("daily_claimed") == 1
                        );
                        map.put(raceId, rp);
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading SQLite race progress for " + uuid, ex);
        }
        return map;
    }

    public CompletableFuture<Void> saveRaceProgressAsync(UUID uuid, RaceProgress rp) {
        return CompletableFuture.runAsync(() -> saveRaceProgressSync(uuid, rp), dbExecutor);
    }

    public void saveRaceProgressSync(UUID uuid, RaceProgress rp) {
        if (uuid == null || rp == null || rp.getRaceId() == null) return;
        String sql = """
            INSERT INTO player_race_progress (
                uuid, race_id, evolution_tier, mastery_level, mastery_xp, core_quest_mask, quests_completed,
                q1, q2, q3, q4, q5, boss_defeated, awakening_boss_defeated, hidden_quest_done,
                daily_date, daily_progress, daily_claimed, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uuid, race_id) DO UPDATE SET
                evolution_tier = excluded.evolution_tier,
                mastery_level = excluded.mastery_level,
                mastery_xp = excluded.mastery_xp,
                core_quest_mask = excluded.core_quest_mask,
                quests_completed = excluded.quests_completed,
                q1 = excluded.q1,
                q2 = excluded.q2,
                q3 = excluded.q3,
                q4 = excluded.q4,
                q5 = excluded.q5,
                boss_defeated = excluded.boss_defeated,
                awakening_boss_defeated = excluded.awakening_boss_defeated,
                hidden_quest_done = excluded.hidden_quest_done,
                daily_date = excluded.daily_date,
                daily_progress = excluded.daily_progress,
                daily_claimed = excluded.daily_claimed,
                updated_at = excluded.updated_at;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                ps.setString(2, rp.getRaceId());
                ps.setInt(3, rp.getEvolutionTier());
                ps.setInt(4, rp.getMasteryLevel());
                ps.setDouble(5, rp.getMasteryXp());
                ps.setInt(6, rp.getCoreQuestMask());
                ps.setInt(7, rp.getQuestsCompleted());
                ps.setDouble(8, rp.getQ1());
                ps.setDouble(9, rp.getQ2());
                ps.setDouble(10, rp.getQ3());
                ps.setDouble(11, rp.getQ4());
                ps.setDouble(12, rp.getQ5());
                ps.setInt(13, rp.isBossDefeated() ? 1 : 0);
                ps.setInt(14, rp.isAwakeningBossDefeated() ? 1 : 0);
                ps.setInt(15, rp.isHiddenQuestDone() ? 1 : 0);
                ps.setString(16, rp.getDailyDate());
                ps.setInt(17, rp.getDailyProgress());
                ps.setInt(18, rp.isDailyClaimed() ? 1 : 0);
                ps.setLong(19, System.currentTimeMillis());
                ps.executeUpdate();
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error saving SQLite race progress for " + uuid, ex);
        }
    }

    public CompletableFuture<Void> saveAllAsync(Collection<PlayerProfile> profiles) {
        return CompletableFuture.runAsync(() -> {
            for (PlayerProfile p : profiles) {
                saveProfileSync(p);
            }
        }, dbExecutor);
    }

    public void shutdown() {
        dbExecutor.shutdown();
        try {
            dbExecutor.awaitTermination(5, TimeUnit.SECONDS);
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
        }
        if (connection != null) {
            try {
                connection.close();
            } catch (SQLException ignored) {
            }
        }
    }
}
`,
    },
  ];
}
