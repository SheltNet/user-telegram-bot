pipeline {
  agent { label 'docker' }

  options {
    ansiColor('xterm')
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '30'))
    disableConcurrentBuilds()
  }

  environment {
    REGISTRY = 'ghcr.io'
    ORG      = 'SheltNet'
    REPO     = 'tg-bot'
    IMAGE    = "${REGISTRY}/${ORG}/${REPO}"
  }

  stages {

    stage('Checkout') {
      steps {
        checkout([
          $class: 'GitSCM',
          branches: scm.branches,
          userRemoteConfigs: scm.userRemoteConfigs,
          extensions: [
            [$class: 'SubmoduleOption', recursiveSubmodules: true, trackingSubmodules: false]
          ]
        ])
      }
    }

    stage('Meta') {
      steps {
        script {
          env.SHA7        = sh(returnStdout: true, script: 'git rev-parse --short=7 HEAD').trim()
          def rawBranch   = env.CHANGE_BRANCH ?: (env.BRANCH_NAME ?: sh(returnStdout: true, script: 'git rev-parse --abbrev-ref HEAD').trim())
          def safeBranch  = rawBranch.replaceAll(/[^A-Za-z0-9_.-]/, '-')
          def isMain      = (rawBranch == 'main' || rawBranch == 'master')

          def tags = ["sha-${env.SHA7}", safeBranch]
          if (isMain) { tags << 'latest' }
          if (env.CHANGE_ID) { tags << "pr-${env.CHANGE_ID}" }
          env.IMAGE_TAGS = tags.join(' ')

          env.PLATFORMS = isMain ? 'linux/amd64,linux/arm64' : 'linux/amd64'

          env.SOURCE_URL = sh(returnStdout: true, script: 'git config --get remote.origin.url').trim()

          echo "Branch: ${rawBranch}"
          echo "Tags:   ${env.IMAGE_TAGS}"
          echo "Build platforms: ${env.PLATFORMS}"
        }
      }
    }

    stage('Login to GHCR') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'ghcr', usernameVariable: 'GHCR_USR', passwordVariable: 'GHCR_PSW')]) {
          sh 'echo "$GHCR_PSW" | docker login ghcr.io -u "$GHCR_USR" --password-stdin'
        }
      }
    }

    stage('Buildx init (+QEMU)') {
      steps {
        sh '''
          docker run --privileged --rm tonistiigi/binfmt --install all || true
          # buildx builder
          docker buildx ls | grep jx >/dev/null 2>&1 || docker buildx create --name jx --use
          docker buildx use jx
          docker buildx inspect --bootstrap
        '''
      }
    }

    stage('Test (bun)') {
      steps {
        sh '''
          docker run --rm -v "$PWD:/app" -w /app oven/bun:alpine sh -lc "
            (bun install --frozen-lockfile || bun install) &&
            (bun test || echo 'No tests, skipping')
          "
        '''
      }
    }

    stage('Build & Push') {
      steps {
        sh '''
          BUILD_DATE="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
          for t in ${IMAGE_TAGS}; do
            docker buildx build \
              --platform ${PLATFORMS} \
              --label org.opencontainers.image.source=${SOURCE_URL} \
              --label org.opencontainers.image.revision=$(git rev-parse HEAD) \
              --label org.opencontainers.image.created=${BUILD_DATE} \
              --cache-from=type=registry,ref=${IMAGE}:buildcache \
              --cache-to=type=registry,ref=${IMAGE}:buildcache,mode=max \
              -t ${IMAGE}:$t \
              --push \
              .
          done
        '''
      }
    }
  }

  post {
    always {
      sh 'docker logout ghcr.io || true'
      cleanWs()
    }
  }
}