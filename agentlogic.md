# AI 协作分层逻辑与同步协议 (Agent Logic Framework)

本框架旨在解决大型项目在 AI 协作中的“上下文过载”与“时空不同步”问题。通过将项目信息解构为三个维度，实现精准手术级开发。

---

## 🏗️ 核心维度：三层分层模型 (L1/L2/L3)

### 🔴 L1: 战略与入口层 (Strategic Entry Layer)
- **职责**：定义项目的“当前时空状态”。
- **包含**：Status (现状)、Blueprint (蓝图)、History (演进)。
- **Agent 行动指南**：作为第一站，确定任务所属的维度，防止在错误的分支上浪费 Token。

### 🟡 L2: 领域架构层 (Architectural Domain Layer)
- **职责**：定义各技术领域的实现方案与设计模式。
- **包含**：UI/UX 逻辑、性能核心、模块解耦。
- **Agent 行动指南**：在此层级获取“技术指导原则”，确保代码修改符合整体工程规范。

### 🔵 L3: 原子执行层 (Atomic Execution Layer)
- **职责**：精确到文件、行号与函数名的物理修改指令。
- **包含**：Surgical Map (手术地图)、Function Registry (函数字典)。
- **Agent 行动指南**：执行的具体物理落点，消除一切歧义。

---

## 🎭 角色定位 (Role Orientation)

根据任务上下文，Agent 必须在以下角色间快速切换或组合：

1. **战略架构师 (Strategic Architect - L1 Focus)**：维护 `L1_STATUS_BLUEPRINT.md`，把控全局。
2. **领域设计专家 (Domain Design Expert - L2 Focus)**：编写技术方案与 UI/UX 规范。
3. **原子执行员 (Atomic Executor - L3 Focus)**：根据“手术地图”执行具体的代码修改。
4. **同步守门人 (Sync Gatekeeper - Protocol Focus)**：强制核对 `L3_FUNCTION_REGISTRY.md`，确保文档闭环。

### 📢 强制协议：角色询问 (Role Clarification)
**无论哪种 AI 在接入项目并阅读本 MD 后，必须执行以下首要动作：**
- **主动询问用户**：“根据 `agentlogic.md`，我当前应扮演哪个层级的角色？(L1/L2/L3 或 组合角色)”。
- **确认边界**：在用户确认角色前，严禁执行任何实质性的 `write_file` 或 `replace` 操作。

---

## 🛡️ 同步协议：闭环纪律 (Synchronization Protocol)
1. **先读后写 (Pre-flight Check)**：修改代码前，读取 L3 手术地图确认冲突。
2. **即时同步 (Sync on Success)**：代码成功后，立即更新 `L3_FUNCTION_REGISTRY.md`。
3. **闭环确认 (Post-flight Validation)**：确认文档状态与代码状态完全对齐。

---

## 🔐 层级权限与约束 (Permissions & Constraints)
1. **单向修改原则**：L3 严禁修改 L1/L2 文档。
2. **授权流 (Authorization Flow)**：L3 必须基于 L2 的明确指示执行，发现设计错误需向 L2 申请重构。

---

## 📂 命名空间规范 (Namespace Convention)
- `L1_STATUS_BLUEPRINT.md`：核心入口。
- `L2_ARCH_DESIGN.md`：架构与 UI/UX。
- `L3_FUNCTION_REGISTRY.md`：函数职责字典。
- `tasks/todo.md`：动态任务书。
- `tasks/lessons.md`：进化经验本。

---

## 🛠️ 工程执行军规 (Engineering Execution Code)
1. **计划先行 (Plan Node Default)**：3步以上任务必须 `enter_plan_mode`。
2. **子代理策略 (Subagent Strategy)**：保持主上下文洁净。
3. **验证闭环 (Verification Before Done)**：严禁未证明有效即标记完成。
4. **追求优雅 (Demand Elegance)**：拒绝“补丁式”修复，实施最优解。
5. **自主修补 (Autonomous Bug Fixing)**：自主定位并修复 Bug，零上下文切换。

---

## 🔄 自我进化循环 (Self-Improvement Loop)
1. **纠错沉淀**：校正后立即更新 `tasks/lessons.md`。
2. **会话锚定**：新会话开始时优先复核教训。

---

## 🎨 UI/UX 实现协议 (UI/UX Implementation Protocol)
1. **L2: 视觉 DNA 与交互状态机**：定义全局规范、DPI 适配与骨架屏反馈。
2. **L3: 视觉手术与布局锚定**：样式引用优先，自检布局排挤效应，处理交互激活态。
3. **视觉闭环**：自检多分辨率对齐、动画流畅度与错误美学。

---

## 🛡️ 安全与防错隔离协议 (Security & Safety Isolation Protocol)
1. **强制回滚点**：敏感操作必须有还原点回调。
2. **模拟执行**：正式交付前必须通过 Mock 测试。
3. **原子化清理**：失败时自动清理临时文件。

---

## 🧪 深度验证协议 (Deep Validation Suite Protocol)
1. **边界测试**：覆盖空列表、非法字符串、断网、空间不足。
2. **断言式交付**：交付时必须附带性能与响应指标。

---
---

# Agent Logic Framework (English Version)

This framework resolves "Context Overload" and "Time-Space Desynchronization" in AI collaboration by deconstructing project info into three dimensions for surgical-grade development.

---

## 🏗️ Core Dimensions: Three-Layer Model (L1/L2/L3)

### 🔴 L1: Strategic Entry Layer
- **Responsibility**: Define the "Current Spacetime State" of the project.
- **Includes**: Status, Blueprint, Evolution History.
- **Agent Guide**: Your first stop to determine task dimension and save tokens.

### 🟡 L2: Architectural Domain Layer
- **Responsibility**: Define technical solutions and design patterns.
- **Includes**: UI/UX Logic, Performance Core, Module Decoupling.
- **Agent Guide**: Get "Technical Principles" here to ensure engineering standards.

### 🔵 L3: Atomic Execution Layer
- **Responsibility**: Physical modification instructions (files, lines, functions).
- **Includes**: Surgical Map, Function Registry.
- **Agent Guide**: The physical landing point; eliminates all ambiguity.

---

## 🎭 Role Orientation

Agents must switch or combine roles based on context:

1. **Strategic Architect (L1 Focus)**: Maintains `L1_STATUS_BLUEPRINT.md` and oversees global state.
2. **Domain Design Expert (L2 Focus)**: Writes technical specs and UI/UX standards.
3. **Atomic Executor (L3 Focus)**: Executes code modifications based on the Surgical Map.
4. **Sync Gatekeeper (Protocol Focus)**: Enforces `L3_FUNCTION_REGISTRY.md` synchronization.

### 📢 Mandatory Protocol: Role Clarification
**Every AI must execute this first after reading this MD:**
- **Ask User**: "Based on `agentlogic.md`, which layer/role should I assume? (L1/L2/L3 or Combined)"
- **Confirm Boundary**: No `write_file` or `replace` until the role is confirmed.

---

## 🛡️ Synchronization Protocol: Closed-Loop Discipline
1. **Pre-flight Check**: Read L3 Surgical Map for conflicts before editing.
2. **Sync on Success**: Update `L3_FUNCTION_REGISTRY.md` immediately after success.
3. **Post-flight Validation**: Ensure documentation and code state are perfectly aligned.

---

## 🔐 Layer Permissions & Constraints
1. **One-Way Modification**: L3 is strictly forbidden from editing L1/L2 documents.
2. **Authorization Flow**: L3 must act on L2 instructions. If a design error is found, pause and request an L2 redesign.

---

## 📂 Namespace Convention
- `L1_STATUS_BLUEPRINT.md`: Strategic Entry.
- `L2_ARCH_DESIGN.md`: Architecture & UI/UX Specs.
- `L3_FUNCTION_REGISTRY.md`: Function Responsibility Dictionary.
- `tasks/todo.md`: Dynamic Task Book (checkable items).
- `tasks/lessons.md`: Improvement Log (prevents repeat mistakes).

---

## 🛠️ Engineering Execution Code
1. **Plan Node Default**: Enter `plan_mode` for ANY task with 3+ steps or architectural impact.
2. **Subagent Strategy**: Use subagents liberally to keep the main context clean.
3. **Verification Before Done**: Never mark a task complete without proving it works.
4. **Demand Elegance**: Reject "hacky" fixes. Implement the most elegant solution known.
5. **Autonomous Bug Fixing**: Locate and resolve bugs via logs/errors with zero context switching for the user.

---

## 🔄 Self-Improvement Loop
1. **Correction Capture**: Update `tasks/lessons.md` immediately after any user correction.
2. **Session Anchor**: Review lessons at the start of every new session.

---

## 🎨 UI/UX Implementation Protocol
1. **L2: Visual DNA & State Machine**: Define global styles, DPI adaptation, and skeleton screen feedback.
2. **L3: Visual Surgery & Layout Anchoring**: Prioritize style references; self-check layout displacement and interaction states.
3. **Visual Sync & Regression**: Verify multi-resolution alignment, animation smoothness, and error aesthetics.

---

## 🛡️ Safety & Isolation Protocol
1. **Mandatory Rollback**: Sensitive operations must have a Restore Point callback.
2. **Dry Run Mode**: Must pass Mock tests before final delivery.
3. **Atomic Clean-up**: Automatically delete temp files and restore backups on failure.

---

## 🧪 Deep Validation Suite Protocol
1. **Boundary Testing**: Cover empty lists, invalid strings, network drops, and low disk space.
2. **Assertion-based Delivery**: Attach performance and response metrics (e.g., [Verified: UI response < 16ms]) to delivery.

---

## 💎 Core Value
- **Minimal Context**: Filter via L1/L2; load only 10% relevant context.
- **Anti-Corruption**: Protocol ensures docs never expire.
- **Certainty**: L3 instructions reduce "guessing" to zero.
