// ============================================================
// 简历工坊 · 核心应用逻辑
// ============================================================

// ============================================================
// 模板分类配置 - 便于扩展新模板
// ============================================================
const TEMPLATE_CATEGORIES = {
  business: {
    name: '商务',
    icon: '💼',
    color: '#1e3a5f',
    templates: [
      { id: 'professional', name: '专业商务', color: '#1e3a5f' },
      { id: 'classic', name: '经典蓝', color: '#4F6EF7' },
      { id: 'modern', name: '现代灰', color: '#2d3142' },
      { id: 'bold', name: '简约黑', color: '#1a1d2e' }
    ]
  },
  creative: {
    name: '创意',
    icon: '🎨',
    color: '#764ba2',
    templates: [
      { id: 'creative', name: '创意彩', color: 'linear-gradient(135deg, #667eea, #764ba2, #f093fb)' },
      { id: 'elegant', name: '优雅绿', color: '#2d9c5e' },
      { id: 'vibrant', name: '活力橙', color: '#ff6b35' },
      { id: 'purple', name: '神秘紫', color: '#8b5cf6' }
    ]
  },
  minimal: {
    name: '简约',
    icon: '✨',
    color: '#666666',
    templates: [
      { id: 'minimal', name: '极简白', color: '#f5f5f5', textColor: '#333' },
      { id: 'clean', name: '净雅灰', color: '#e8e8e8', textColor: '#555' },
      { id: 'soft', name: '柔和米', color: '#faf8f5', textColor: '#666' }
    ]
  },
  tech: {
    name: '技术',
    icon: '💻',
    color: '#238636',
    templates: [
      { id: 'tech', name: '技术风', color: '#0d1117' },
      { id: 'coder', name: '程序员', color: '#161b22' },
      { id: 'hacker', name: '极客黑', color: '#1a1a1a' },
      { id: 'blueprint', name: '蓝图风', color: '#0066cc' }
    ]
  }
};

// 当前选中的分类和模板
let currentCategory = 'business';
let currentTemplate = 'professional';

// 全局数据存储
const resumeData = {
  name: '',
  title: '',
  phone: '',
  email: '',
  location: '',
  website: '',
  experience: '',
  status: '',
  summary: '',
  avatar: '',
  experiences: [],
  educations: [],
  skills: [],
  projects: [],
  certs: []
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  renderTemplateGrid();
  updateCategoryButtons();
  renderPreview();

  // 点击外部关闭面板
  document.addEventListener('click', (e) => {
    const selector = document.getElementById('template-selector');
    const panel = document.getElementById('template-panel');
    if (!selector.contains(e.target)) {
      closeTemplateDropdown();
    }
  });
});

// ============================================================
// 模板选择器 - 折叠/展开
// ============================================================
function toggleTemplateDropdown() {
  const panel = document.getElementById('template-panel');
  const icon = document.getElementById('dropdown-icon');

  if (panel.classList.contains('open')) {
    closeTemplateDropdown();
  } else {
    panel.classList.add('open');
    icon.classList.add('open');
  }
}

function closeTemplateDropdown() {
  const panel = document.getElementById('template-panel');
  const icon = document.getElementById('dropdown-icon');
  panel.classList.remove('open');
  icon.classList.remove('open');
}

// ============================================================
// 渲染模板网格
// ============================================================
function renderTemplateGrid() {
  const grid = document.getElementById('template-grid');
  const category = TEMPLATE_CATEGORIES[currentCategory];
  const templates = category.templates;

  const templatesHTML = templates.map(tpl => {
    const isActive = tpl.id === currentTemplate;
    const bgStyle = tpl.color.includes('gradient')
      ? `background: ${tpl.color};`
      : `background: ${tpl.color};`;
    const textColor = tpl.textColor || '#fff';

    return `
      <button class="template-thumb ${isActive ? 'active' : ''}"
              data-tpl="${tpl.id}"
              onclick="selectTemplate('${tpl.id}')">
        <div class="thumb-preview" style="${bgStyle} color: ${textColor};">
          ${tpl.name.substring(0, 2)}
        </div>
        <div class="thumb-name">${tpl.name}</div>
      </button>
    `;
  }).join('');

  grid.innerHTML = templatesHTML;
}

// ============================================================
// 更新分类按钮状态
// ============================================================
function updateCategoryButtons() {
  // 更新左侧分类列表
  document.querySelectorAll('.category-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === currentCategory);
  });

  // 更新顶部显示
  const category = TEMPLATE_CATEGORIES[currentCategory];
  document.getElementById('current-category-text').textContent = `${category.icon} ${category.name}`;
  document.getElementById('current-template-text').textContent = getCurrentTemplateName();
}

// 获取当前模板名称
function getCurrentTemplateName() {
  for (const cat of Object.values(TEMPLATE_CATEGORIES)) {
    const tpl = cat.templates.find(t => t.id === currentTemplate);
    if (tpl) return tpl.name;
  }
  return '';
}

// ============================================================
// 切换大分类
// ============================================================
function switchCategory(category) {
  currentCategory = category;

  // 更新分类按钮状态
  updateCategoryButtons();

  // 渲染该分类的模板
  renderTemplateGrid();

  // 选择该分类的当前模板（保持之前的选择）
  applyTemplate(currentTemplate);
}

// ============================================================
// 选择模板
// ============================================================
function selectTemplate(tpl) {
  applyTemplate(tpl);
  closeTemplateDropdown();
}

// 应用模板
function applyTemplate(tpl) {
  currentTemplate = tpl;

  // 更新预览区的模板类
  const preview = document.getElementById('resume-preview');
  preview.className = `resume-paper tpl-${tpl}`;

  // 更新模板按钮状态
  document.querySelectorAll('.template-thumb').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tpl === tpl);
  });

  // 更新顶部显示的模板名称
  document.getElementById('current-template-text').textContent = getCurrentTemplateName();

  // 更新简历预览
  renderPreview();
}

// 保持 switchTemplate 兼容旧代码
function switchTemplate(tpl) {
  // 如果模板不在当前分类，自动切换分类
  const category = TEMPLATE_CATEGORIES[currentCategory];
  const templateExists = category.templates.some(t => t.id === tpl);

  if (!templateExists) {
    // 查找模板属于哪个分类
    for (const [catKey, catValue] of Object.entries(TEMPLATE_CATEGORIES)) {
      if (catValue.templates.some(t => t.id === tpl)) {
        currentCategory = catKey;
        updateCategoryButtons();
        renderTemplateGrid();
        break;
      }
    }
  }

  applyTemplate(tpl);
}

// ============================================================
// 头像上传处理
// ============================================================
function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件！');
    return;
  }

  // 检查文件大小 (最大 2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('图片大小不能超过 2MB！');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    resumeData.avatar = e.target.result;

    // 显示预览
    const img = document.getElementById('avatar-img');
    const placeholder = document.getElementById('avatar-placeholder');
    img.src = e.target.result;
    img.style.display = 'block';
    placeholder.style.display = 'none';

    // 更新简历预览
    renderPreview();
  };
  reader.readAsDataURL(file);
}

function removeAvatar() {
  resumeData.avatar = '';
  document.getElementById('avatar-img').src = '';
  document.getElementById('avatar-img').style.display = 'none';
  document.getElementById('avatar-placeholder').style.display = 'block';
  document.getElementById('avatar-input').value = '';
  renderPreview();
}

// ============================================================
// 区块折叠/展开
// ============================================================
function toggleSection(sectionId) {
  const section = document.getElementById(sectionId);
  const body = section?.querySelector('.section-body');
  const arrow = section?.querySelector('.collapse-arrow');

  if (!body || !arrow) return;

  const isCollapsed = body.classList.contains('collapsed');

  if (isCollapsed) {
    // 展开
    body.classList.remove('collapsed');
    arrow.classList.add('expanded');
  } else {
    // 折叠
    body.classList.add('collapsed');
    arrow.classList.remove('expanded');
  }
}

// 模板切换
function switchTemplate(tpl) {
  currentTemplate = tpl;
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tpl === tpl);
  });
  const preview = document.getElementById('resume-preview');
  preview.className = `resume-paper tpl-${tpl}`;
  renderPreview();
}

// 滚动到指定区块
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navBtn = document.querySelector(`.nav-item[onclick="scrollToSection('${id}')"]`);
    if (navBtn) navBtn.classList.add('active');
  }
}

// 渲染预览
function renderPreview() {
  // 收集表单数据
  resumeData.name = document.getElementById('f-name')?.value || '';
  resumeData.title = document.getElementById('f-title')?.value || '';
  resumeData.phone = document.getElementById('f-phone')?.value || '';
  resumeData.email = document.getElementById('f-email')?.value || '';
  resumeData.location = document.getElementById('f-location')?.value || '';
  resumeData.website = document.getElementById('f-website')?.value || '';
  resumeData.experience = document.getElementById('f-experience')?.value || '';
  resumeData.status = document.getElementById('f-status')?.value || '';
  resumeData.summary = document.getElementById('f-summary')?.value || '';

  // 收集工作经历
  resumeData.experiences = [];
  document.querySelectorAll('.exp-item').forEach(item => {
    resumeData.experiences.push({
      company: item.querySelector('.exp-company')?.value || '',
      role: item.querySelector('.exp-role')?.value || '',
      startDate: item.querySelector('.exp-start')?.value || '',
      endDate: item.querySelector('.exp-end')?.value || '',
      current: item.querySelector('.exp-current')?.checked || false,
      description: item.querySelector('.exp-desc')?.value || ''
    });
  });

  // 收集教育背景
  resumeData.educations = [];
  document.querySelectorAll('.edu-item').forEach(item => {
    resumeData.educations.push({
      school: item.querySelector('.edu-school')?.value || '',
      degree: item.querySelector('.edu-degree')?.value || '',
      major: item.querySelector('.edu-major')?.value || '',
      startDate: item.querySelector('.edu-start')?.value || '',
      endDate: item.querySelector('.edu-end')?.value || '',
      gpa: item.querySelector('.edu-gpa')?.value || '',
      description: item.querySelector('.edu-desc')?.value || ''
    });
  });

  // 收集技能
  resumeData.skills = [];
  document.querySelectorAll('.skill-item').forEach(item => {
    const name = item.querySelector('.skill-name-input')?.value || '';
    const level = parseInt(item.querySelector('.skill-level')?.dataset.level || '0');
    if (name.trim()) {
      resumeData.skills.push({ name, level });
    }
  });

  // 收集项目经历
  resumeData.projects = [];
  document.querySelectorAll('.project-item').forEach(item => {
    resumeData.projects.push({
      name: item.querySelector('.proj-name')?.value || '',
      role: item.querySelector('.proj-role')?.value || '',
      date: item.querySelector('.proj-date')?.value || '',
      link: item.querySelector('.proj-link')?.value || '',
      description: item.querySelector('.proj-desc')?.value || ''
    });
  });

  // 收集证书
  resumeData.certs = [];
  document.querySelectorAll('.cert-item').forEach(item => {
    const name = item.querySelector('.cert-name-input')?.value || '';
    const date = item.querySelector('.cert-date-input')?.value || '';
    if (name.trim()) {
      resumeData.certs.push({ name, date });
    }
  });

  // 生成 HTML
  const html = generateResumeHTML();
  document.getElementById('resume-preview').innerHTML = html;
}

// 生成简历 HTML
function generateResumeHTML() {
  const { name, title, phone, email, location, website, experience, status, summary, avatar, experiences, educations, skills, projects, certs } = resumeData;

  const nameInitial = name ? name.charAt(0).toUpperCase() : '';
  const hasContact = phone || email || location || website;

  // 头像 HTML 辅助函数
  const avatarHTML = avatar
    ? `<img src="${avatar}" alt="头像" class="avatar-photo" />`
    : `<span class="avatar-initial">${nameInitial}</span>`;

  // 根据模板生成不同的头部
  let headerHTML = '';
  let bodyHTML = '';

  if (currentTemplate === 'classic') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="header-info">
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${experience ? `<span class="exp-years">${experience}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'modern') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  } else if (currentTemplate === 'elegant') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div>
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'bold') {
    headerHTML = `
      <div class="resume-header">
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}
        ${hasContact ? `
          <div class="resume-contacts">
            ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
            ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
            ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
            ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  } else if (currentTemplate === 'creative') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="header-info">
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'professional') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  } else if (currentTemplate === 'minimal') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div>
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'tech') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  } else if (currentTemplate === 'vibrant') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="header-info">
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'purple') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="header-info">
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'clean') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div>
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'soft') {
    headerHTML = `
      <div class="resume-header">
        <div class="avatar-area">${avatarHTML}</div>
        <div>
          <div class="resume-name">${name || '您的姓名'}</div>
          ${title ? `<div class="resume-title">${title}</div>` : ''}
          ${status ? `<span class="status-badge">${status}</span>` : ''}
          ${hasContact ? `
            <div class="resume-contacts">
              ${phone ? `<span class="contact-item">📱 ${phone}</span>` : ''}
              ${email ? `<span class="contact-item">✉️ ${email}</span>` : ''}
              ${location ? `<span class="contact-item">📍 ${location}</span>` : ''}
              ${website ? `<span class="contact-item">🌐 ${website}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } else if (currentTemplate === 'coder') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  } else if (currentTemplate === 'hacker') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  } else if (currentTemplate === 'blueprint') {
    headerHTML = `
      <div class="resume-sidebar">
        <div class="avatar-area">${avatarHTML}</div>
        <div class="resume-name">${name || '您的姓名'}</div>
        ${title ? `<div class="resume-title">${title}</div>` : ''}
        ${status ? `<span class="status-badge">${status}</span>` : ''}

        <div class="sidebar-section">
          <div class="sidebar-section-title">联系方式</div>
          ${phone ? `<div class="contact-item">📱 ${phone}</div>` : ''}
          ${email ? `<div class="contact-item">✉️ ${email}</div>` : ''}
          ${location ? `<div class="contact-item">📍 ${location}</div>` : ''}
          ${website ? `<div class="contact-item">🌐 ${website}</div>` : ''}
        </div>
      </div>
    `;
    bodyHTML = `<div class="resume-main">`;
  }

  // 主体内容
  let sections = '';

  // 个人简介
  if (summary) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">个人简介</div>
        <div class="resume-summary">${summary}</div>
      </div>
    `;
  }

  // 工作经历
  if (experiences.length > 0 && experiences.some(e => e.company || e.role)) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">工作经历</div>
        ${experiences.filter(e => e.company || e.role).map(exp => `
          <div class="resume-item">
            <div class="item-head">
              <span class="item-company">${exp.company}</span>
              <span class="item-date">${exp.startDate}${exp.startDate && (exp.endDate || exp.current) ? ' - ' : ''}${exp.current ? '至今' : exp.endDate}</span>
            </div>
            ${exp.role ? `<div class="item-role">${exp.role}</div>` : ''}
            ${exp.description ? `<div class="item-desc">${exp.description}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  // 教育背景
  if (educations.length > 0 && educations.some(e => e.school)) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">教育背景</div>
        ${educations.filter(e => e.school).map(edu => `
          <div class="edu-item">
            <div class="item-head">
              <span class="edu-school">${edu.school}</span>
              <span class="item-date">${edu.startDate}${edu.startDate && edu.endDate ? ' - ' : ''}${edu.endDate}</span>
            </div>
            ${(edu.degree || edu.major) ? `<div class="edu-detail">${[edu.degree, edu.major].filter(Boolean).join(' · ')}</div>` : ''}
            ${edu.gpa ? `<div class="edu-desc">GPA: ${edu.gpa}</div>` : ''}
            ${edu.description ? `<div class="edu-desc">${edu.description}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  // 专业技能
  if (skills.length > 0) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">专业技能</div>
        <div class="skill-list-display">
          ${skills.map(skill => `
            <div class="skill-display-item">
              <span class="skill-name">${skill.name}</span>
              <div class="skill-stars">
                ${[1,2,3,4,5].map(i => `<span class="skill-star ${i <= skill.level ? 'lit' : 'dim'}">★</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // 项目经历
  if (projects.length > 0 && projects.some(p => p.name)) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">项目经历</div>
        ${projects.filter(p => p.name).map(proj => `
          <div class="resume-item">
            <div class="item-head">
              <span class="item-company">${proj.name}</span>
              <span class="item-date">${proj.date}</span>
            </div>
            ${proj.role ? `<div class="item-role">${proj.role}</div>` : ''}
            ${proj.link ? `<div class="project-link">🔗 ${proj.link}</div>` : ''}
            ${proj.description ? `<div class="item-desc">${proj.description}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  // 证书荣誉
  if (certs.length > 0) {
    sections += `
      <div class="resume-section">
        <div class="resume-section-title">证书荣誉</div>
        <div class="cert-list-display">
          ${certs.map(cert => `
            <div class="cert-item-display">
              <span class="cert-item-name">🏆 ${cert.name}</span>
              ${cert.date ? `<span class="cert-item-date">${cert.date}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (currentTemplate === 'modern') {
    bodyHTML += sections + '</div>';
  } else {
    bodyHTML = `<div class="resume-body">${sections}</div>`;
  }

  // 空状态
  if (!name && !title && !summary && experiences.length === 0 && educations.length === 0 && skills.length === 0) {
    return `
      <div class="resume-empty">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <rect x="12" y="8" width="40" height="48" rx="4" stroke="currentColor" stroke-width="2"/>
          <path d="M20 20h24M20 28h24M20 36h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p>开始填写左侧信息，实时预览您的简历</p>
      </div>
    `;
  }

  return headerHTML + bodyHTML;
}

// ============================================================
// 添加工作经历
// ============================================================
function addExperience() {
  const id = 'exp-' + Date.now();
  const html = `
    <div class="item-card exp-item" id="${id}">
      <div class="item-card-header" onclick="toggleCard('${id}')">
        <span class="item-card-title">工作经历</span>
        <span class="item-card-subtitle"></span>
        <span class="item-toggle">▼</span>
      </div>
      <div class="item-body">
        <div class="form-grid">
          <div class="form-group">
            <label>公司名称</label>
            <input type="text" class="exp-company" placeholder="公司名称" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>职位</label>
            <input type="text" class="exp-role" placeholder="前端工程师" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>开始时间</label>
            <input type="text" class="exp-start" placeholder="2020.01" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>结束时间</label>
            <input type="text" class="exp-end" placeholder="2023.06" oninput="renderPreview()" />
          </div>
          <div class="form-group full">
            <label>工作描述</label>
            <textarea class="exp-desc" rows="3" placeholder="简述您的工作职责和成就..." oninput="renderPreview()"></textarea>
          </div>
        </div>
        <div style="text-align:right;padding:8px 12px;">
          <button class="del-btn" onclick="removeItem('${id}')">删除</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('exp-list').insertAdjacentHTML('beforeend', html);
}

// 添加教育背景
function addEducation() {
  const id = 'edu-' + Date.now();
  const html = `
    <div class="item-card edu-item" id="${id}">
      <div class="item-card-header" onclick="toggleCard('${id}')">
        <span class="item-card-title">教育背景</span>
        <span class="item-card-subtitle"></span>
        <span class="item-toggle">▼</span>
      </div>
      <div class="item-body">
        <div class="form-grid">
          <div class="form-group">
            <label>学校名称</label>
            <input type="text" class="edu-school" placeholder="学校名称" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>学历</label>
            <input type="text" class="edu-degree" placeholder="本科/硕士" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>专业</label>
            <input type="text" class="edu-major" placeholder="计算机科学" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>GPA</label>
            <input type="text" class="edu-gpa" placeholder="3.8/4.0" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>开始时间</label>
            <input type="text" class="edu-start" placeholder="2016.09" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>结束时间</label>
            <input type="text" class="edu-end" placeholder="2020.06" oninput="renderPreview()" />
          </div>
          <div class="form-group full">
            <label>其他说明</label>
            <textarea class="edu-desc" rows="2" placeholder="荣誉、奖项、交换经历等..." oninput="renderPreview()"></textarea>
          </div>
        </div>
        <div style="text-align:right;padding:8px 12px;">
          <button class="del-btn" onclick="removeItem('${id}')">删除</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('edu-list').insertAdjacentHTML('beforeend', html);
}

// 添加技能
function addSkill() {
  const id = 'skill-' + Date.now();
  const html = `
    <div class="skill-row skill-item" id="${id}">
      <input type="text" class="skill-name-input" placeholder="技能名称，如：JavaScript" oninput="renderPreview()" />
      <div class="skill-level" data-level="3">
        ${[1,2,3,4,5].map(i => `<span class="star ${i <= 3 ? 'lit' : ''}" onclick="setSkillLevel('${id}', ${i})">★</span>`).join('')}
      </div>
      <button class="del-btn" onclick="removeItem('${id}')">删除</button>
    </div>
  `;
  document.getElementById('skill-list').insertAdjacentHTML('beforeend', html);
}

// 设置技能等级
function setSkillLevel(itemId, level) {
  const item = document.getElementById(itemId);
  if (item) {
    item.querySelector('.skill-level').dataset.level = level;
    item.querySelectorAll('.star').forEach((star, idx) => {
      star.classList.toggle('lit', idx < level);
    });
    renderPreview();
  }
}

// 添加项目
function addProject() {
  const id = 'proj-' + Date.now();
  const html = `
    <div class="item-card project-item" id="${id}">
      <div class="item-card-header" onclick="toggleCard('${id}')">
        <span class="item-card-title">项目经历</span>
        <span class="item-card-subtitle"></span>
        <span class="item-toggle">▼</span>
      </div>
      <div class="item-body">
        <div class="form-grid">
          <div class="form-group">
            <label>项目名称</label>
            <input type="text" class="proj-name" placeholder="项目名称" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>担任角色</label>
            <input type="text" class="proj-role" placeholder="前端负责人" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>时间</label>
            <input type="text" class="proj-date" placeholder="2022.01-2022.06" oninput="renderPreview()" />
          </div>
          <div class="form-group">
            <label>项目链接</label>
            <input type="text" class="proj-link" placeholder="https://github.com/..." oninput="renderPreview()" />
          </div>
          <div class="form-group full">
            <label>项目描述</label>
            <textarea class="proj-desc" rows="3" placeholder="项目背景、技术栈、您的贡献..." oninput="renderPreview()"></textarea>
          </div>
        </div>
        <div style="text-align:right;padding:8px 12px;">
          <button class="del-btn" onclick="removeItem('${id}')">删除</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('project-list').insertAdjacentHTML('beforeend', html);
}

// 添加证书
function addCert() {
  const id = 'cert-' + Date.now();
  const html = `
    <div class="cert-row cert-item" id="${id}">
      <input type="text" class="cert-name-input" placeholder="证书名称，如：CET-6" oninput="renderPreview()" />
      <input type="text" class="cert-date cert-date-input" placeholder="获得时间" oninput="renderPreview()" />
      <button class="del-btn" onclick="removeItem('${id}')">删除</button>
    </div>
  `;
  document.getElementById('cert-list').insertAdjacentHTML('beforeend', html);
}

// 折叠/展开卡片
function toggleCard(id) {
  const card = document.getElementById(id);
  const body = card?.querySelector('.item-body');
  const toggle = card?.querySelector('.item-toggle');
  if (body) {
    body.classList.toggle('collapsed');
    toggle?.classList.toggle('open');
  }
}

// 删除条目
function removeItem(id) {
  const item = document.getElementById(id);
  if (item) {
    item.remove();
    renderPreview();
  }
}

// ============================================================
// 导出 PDF
// ============================================================
async function exportPDF() {
  const element = document.getElementById('resume-preview');
  const name = resumeData.name || '简历';

  // 显示加载状态
  const btn = document.querySelector('.btn-primary');
  const originalText = btn.innerHTML;
  btn.innerHTML = '正在生成...';
  btn.disabled = true;

  try {
    // 创建 canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);

    // 计算 PDF 尺寸
    const pdfWidth = 210; // A4 宽度 mm
    const pdfHeight = 297; // A4 高度 mm
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const finalWidth = imgWidth * ratio;
    const finalHeight = imgHeight * ratio;

    // 创建 PDF
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgX = (pdfWidth - finalWidth) / 2;
    const imgY = 0;

    pdf.addImage(imgData, 'JPEG', imgX, imgY, finalWidth, finalHeight);

    // 检查是否是 Electron 环境
    if (window.electronAPI) {
      // Electron 环境 - 保存到桌面
      btn.innerHTML = '正在保存到桌面...';

      const pdfBlob = pdf.output('blob');
      const filename = `${name}_简历.pdf`;
      const saved = await window.electronAPI.saveToDesktop(pdfBlob, filename);

      if (saved) {
        alert(`简历已成功保存到桌面！\n\n文件: ${filename}`);
      } else {
        // 用户取消保存，回退到浏览器下载
        pdf.save(`${name}_简历.pdf`);
      }
    } else {
      // 浏览器环境 - 直接下载
      pdf.save(`${name}_简历.pdf`);
    }
  } catch (error) {
    console.error('导出失败:', error);
    alert('导出失败，请重试！');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
}

// ============================================================
// 加载示例数据
// ============================================================
function loadSampleData() {
  document.getElementById('f-name').value = '张明';
  document.getElementById('f-title').value = '高级前端工程师';
  document.getElementById('f-phone').value = '138-8888-8888';
  document.getElementById('f-email').value = 'zhangming@example.com';
  document.getElementById('f-location').value = '北京市朝阳区';
  document.getElementById('f-website').value = 'github.com/zhangming';
  document.getElementById('f-experience').value = '6年';
  document.getElementById('f-status').value = '在职-考虑机会';
  document.getElementById('f-summary').value = '资深前端工程师，6年前端开发经验，擅长 Vue/React 技术栈，主导过多个大型项目的前端架构设计。热爱技术，关注用户体验，致力于打造高性能、高可用的 Web 应用。';

  // 清空并添加示例工作经历
  document.getElementById('exp-list').innerHTML = '';
  addExperience();
  const expCard = document.querySelector('.exp-item');
  if (expCard) {
    expCard.querySelector('.exp-company').value = '字节跳动';
    expCard.querySelector('.exp-role').value = '高级前端工程师';
    expCard.querySelector('.exp-start').value = '2021.03';
    expCard.querySelector('.exp-end').value = '至今';
    expCard.querySelector('.exp-desc').value = '• 负责抖音创作者平台前端架构设计与开发\n• 主导前端工程化改造，搭建组件库和脚手架工具\n• 优化首屏加载性能，React 项目 LCP 提升 40%\n• 带领 5 人小组，完成多个核心功能迭代';
  }

  addExperience();
  const expCard2 = document.querySelectorAll('.exp-item')[1];
  if (expCard2) {
    expCard2.querySelector('.exp-company').value = '阿里巴巴';
    expCard2.querySelector('.exp-role').value = '前端工程师';
    expCard2.querySelector('.exp-start').value = '2018.07';
    expCard2.querySelector('.exp-end').value = '2021.02';
    expCard2.querySelector('.exp-desc').value = '• 参与淘宝商家后台开发，负责订单模块重构\n• 基于 Vue 搭建内部管理系统框架\n• 推动团队采用 TypeScript，代码质量显著提升';
  }

  // 清空并添加示例教育背景
  document.getElementById('edu-list').innerHTML = '';
  addEducation();
  const eduCard = document.querySelector('.edu-item');
  if (eduCard) {
    eduCard.querySelector('.edu-school').value = '北京邮电大学';
    eduCard.querySelector('.edu-degree').value = '本科';
    eduCard.querySelector('.edu-major').value = '计算机科学与技术';
    eduCard.querySelector('.edu-start').value = '2014.09';
    eduCard.querySelector('.edu-end').value = '2018.06';
    eduCard.querySelector('.edu-gpa').value = '3.8/4.0';
    eduCard.querySelector('.edu-desc').value = '• 校级优秀毕业生\n• ACM 程序设计竞赛省级银奖';
  }

  // 清空并添加示例技能
  document.getElementById('skill-list').innerHTML = '';
  const skills = [
    { name: 'Vue / Vue3', level: 5 },
    { name: 'React', level: 4 },
    { name: 'TypeScript', level: 5 },
    { name: 'Node.js', level: 4 },
    { name: 'Webpack / Vite', level: 4 },
    { name: 'CSS / Sass', level: 5 }
  ];
  skills.forEach(s => {
    addSkill();
    const lastSkill = document.querySelectorAll('.skill-item').slice(-1)[0];
    if (lastSkill) {
      lastSkill.querySelector('.skill-name-input').value = s.name;
      lastSkill.querySelector('.skill-level').dataset.level = s.level;
      lastSkill.querySelectorAll('.star').forEach((star, idx) => {
        star.classList.toggle('lit', idx < s.level);
      });
    }
  });

  // 清空并添加示例项目
  document.getElementById('project-list').innerHTML = '';
  addProject();
  const projCard = document.querySelector('.project-item');
  if (projCard) {
    projCard.querySelector('.proj-name').value = 'Vue Component Library';
    projCard.querySelector('.proj-role').value = '核心贡献者';
    projCard.querySelector('.proj-date').value = '2022.01-至今';
    projCard.querySelector('.proj-link').value = 'github.com/zhangming/vue-lib';
    projCard.querySelector('.proj-desc').value = '• 封装 50+ 高质量 Vue3 组件\n• 支持按需加载和主题定制\n• GitHub Star 2.3k，npm 周下载量 8 万+';
  }

  // 清空并添加示例证书
  document.getElementById('cert-list').innerHTML = '';
  addCert();
  const certCard = document.querySelector('.cert-item');
  if (certCard) {
    certCard.querySelector('.cert-name-input').value = 'AWS Certified Developer';
    certCard.querySelector('.cert-date-input').value = '2023.05';
  }
  addCert();
  const certCard2 = document.querySelectorAll('.cert-item')[1];
  if (certCard2) {
    certCard2.querySelector('.cert-name-input').value = 'PMP 项目管理专业人士';
    certCard2.querySelector('.cert-date-input').value = '2022.11';
  }

  renderPreview();
}
