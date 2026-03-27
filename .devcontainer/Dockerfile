FROM mcr.microsoft.com/devcontainers/python:3.11

# Installer dependances systeme utiles
RUN apt-get update && apt-get install -y \
    curl \
    git \
    unzip \
    build-essential \
    ca-certificates \
    gnupg \
    && rm -rf /var/lib/apt/lists/*

# Installer Node.js 20
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get update \
    && apt-get install -y nodejs

# Installer yarn (souvent utilise avec React)
RUN npm install -g yarn

# Python tools
RUN pip install --upgrade pip

# Sonar Scanner
RUN curl -L -o sonar.zip https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-5.0.1.3006-linux.zip \
    && unzip sonar.zip -d /opt \
    && mv /opt/sonar-scanner-* /opt/sonar-scanner \
    && rm sonar.zip

ENV PATH="/opt/sonar-scanner/bin:${PATH}"

# Bash configuration globale
RUN echo "alias ll='ls -lah'" >> /etc/bash.bashrc && \
    echo "alias yw='yarn dev'" >> /etc/bash.bashrc && \
    echo "alias yb='yarn build'" >> /etc/bash.bashrc && \
    echo "alias py='python'" >> /etc/bash.bashrc && \
    echo "alias pipi='pip install -r requirements.txt'" >> /etc/bash.bashrc && \
    echo "PS1='\n\[\033[0;35m\]┌──(\[\033[1;33m\]\u@\h\[\033[0;35m\])─(\[\033[1;32m\]\w\[\033[0;35m\]) \t \n\[\033[0;35m\]└> \[\033[1;35m\]\$ \[\033[0m\]'" >> /etc/bash.bashrc

# Utilisateur standard de l'image devcontainer
USER vscode

# Workspace
WORKDIR /workspace

CMD ["bash", "-il"]
